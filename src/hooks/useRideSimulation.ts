import { useEffect, useRef, useCallback } from 'react';
import { useTrackingStore } from '../store/trackingStore';
import { createLocationStream, buildFallbackRoute } from '../mock/locationStream';
import { fetchDirections } from '../utils/directions';
import { computeRouteDistanceMeters, getRandomNearbyLocation } from '../utils/geo';
import { generateNearbyTaxis } from '../utils/simulation';
import { useLocationTracking } from './useLocationTracking';
import { GPS_UPDATE_INTERVAL_MS, SEARCH_DELAY_MS, COLORS } from '../constants';
import { LatLng, Captain, RideStatus, RouteSegment } from '../types';
import { logger } from '../utils/logger';
import { extendRoute } from '../simulation/routeExtension';
import { calculateFare, DEFAULT_FARE_CONFIG } from '../simulation/fareEngine';
import { movementEngine } from '../simulation/MovementEngine';
import { tripLifecycleEngine } from '../simulation/TripLifecycleEngine';
import { cleanupRideSession } from '../ride/cleanup/CleanupService';
import { triggerNearbyDiscovery } from '../ride/nearbyDiscovery/DiscoveryTrigger';
import { finalizeTrip } from '../ride/completion/CompletionManager';

export function useRideSimulation() {
  const stopStreamRef = useRef<(() => void) | null>(null);
  const etaIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mountedRef = useRef(false);
  const sessionIdRef = useRef(0);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const { startTracking } = useLocationTracking();

  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  const setTrackedTimeout = useCallback((fn: () => void, delay: number) => {
    const id = setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter(t => t !== id);
      fn();
    }, delay);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const startEtaCountdown = useCallback(() => {
    if (etaIntervalRef.current) clearInterval(etaIntervalRef.current);
    etaIntervalRef.current = setInterval(() => {
      useTrackingStore.setState((s) => ({ eta: Math.max(0, s.eta - 1) }));
    }, 1000);
  }, []);

  const runMovementStream = useCallback(async (
    origin: LatLng,
    destination: LatLng,
    initialStatus: RideStatus,
    segmentType: 'original' | 'extension' = 'original',
    onSegmentComplete?: () => void,
    forcedRoute?: LatLng[]
  ) => {
    if (!mountedRef.current) return;
    
    if (stopStreamRef.current) {
      stopStreamRef.current();
      stopStreamRef.current = null;
    }

    sessionIdRef.current += 1;
    const currentSession = sessionIdRef.current;
    movementEngine.reset();

    let route = forcedRoute;
    if (!route) {
      const directions = await fetchDirections(origin, destination);
      if (!mountedRef.current || sessionIdRef.current !== currentSession) return;
      
      route = directions?.polyline && directions.polyline.length > 1
        ? directions.polyline
        : buildFallbackRoute(origin, destination);
    }

    const totalDist = computeRouteDistanceMeters(route);
    const totalEta = Math.round(totalDist / 5); // Simple ETA: 5m/s or 18km/h average in city

    const segment: RouteSegment = {
      id: `SEG_${Date.now()}`,
      type: segmentType,
      coordinates: route,
      color: segmentType === 'original' ? COLORS.routeAhead : COLORS.accentOrange,
      isCompleted: false
    };

    const { addSegment, setStatus, setEta, setDistance, setTravelledIndex } = useTrackingStore.getState();
    
    if (!origin || !destination) {
      logger.error('Cannot start movement stream: Missing origin or destination');
      return;
    }

    addSegment(segment);
    setStatus(initialStatus);
    setEta(totalEta);
    setDistance(totalDist);
    startEtaCountdown();

    const stopFn = createLocationStream(
      () => route,
      (loc, index) => {
        if (!mountedRef.current || currentSession !== sessionIdRef.current) return;
        
        const state = useTrackingStore.getState();
        if (state.status === 'completed' || state.status === 'searching') {
          if (stopStreamRef.current) {
            stopStreamRef.current();
            stopStreamRef.current = null;
          }
          return;
        }

        const progress = index / (route.length - 1);
        const distanceRemaining = Math.max(0, totalDist * (1 - progress));
        const etaRemaining = Math.max(0, totalEta * (1 - progress));
        
        const nextState = movementEngine.computeNextState(route, index);
        const nextStatus = tripLifecycleEngine.validateTransition(
          state.status,
          initialStatus,
          loc,
          destination,
          progress
        );

        useTrackingStore.setState({
          captainLocation: nextState.location,
          captainBearing: nextState.bearing,
          travelledIndex: index,
          status: nextStatus,
          distance: distanceRemaining,
          eta: Math.round(etaRemaining),
          isExtraPromptVisible: tripLifecycleEngine.shouldShowExtraPrompt(nextStatus)
        });

        // Fare Calculation - Only during trip phases
        const isTripPhase = nextStatus === 'ride_started' || 
                           nextStatus === 'approaching_destination' || 
                           nextStatus === 'decision_pending' || 
                           nextStatus === 'extra_route_active';

        if (isTripPhase) {
          const distanceCoveredKm = progress * (totalDist / 1000);
          const durationMins = progress * (totalEta / 60);

          const currentSegmentFare = calculateFare(
            distanceCoveredKm,
            durationMins,
            DEFAULT_FARE_CONFIG,
            nextStatus === 'extra_route_active',
            nextStatus !== 'extra_route_active'
          );
          
          if (nextStatus === 'extra_route_active') {
            useTrackingStore.setState({ 
              extraFare: currentSegmentFare, 
              totalFare: state.baseFare + currentSegmentFare 
            });
          } else {
            useTrackingStore.setState({ 
              baseFare: currentSegmentFare, 
              totalFare: currentSegmentFare 
            });
          }
        }

        if (index === route.length - 1) {
          if (etaIntervalRef.current) clearInterval(etaIntervalRef.current);
          setEta(0);
          setDistance(0);
          onSegmentComplete?.();
        }
      },
      GPS_UPDATE_INTERVAL_MS,
    );
    stopStreamRef.current = stopFn;
  }, [startEtaCountdown]);

  const selectCaptain = useCallback((selectedCaptain: Captain) => {
    useTrackingStore.getState().setCaptain(selectedCaptain);
    useTrackingStore.getState().setStatus('captain_selected');
  }, []);

  const confirmBooking = useCallback(async () => {
    let { captain, userLocation, nearbyCaptains, setStatus, setRideId, clearSegments, setCaptain } = useTrackingStore.getState();
    
    logger.info('Attempting to confirm booking...', { 
      hasCaptain: !!captain, 
      hasUserLoc: !!userLocation,
      isMounted: mountedRef.current 
    });

    // Auto-select first captain if none selected (safety for quick booking)
    if (!captain && nearbyCaptains.length > 0) {
      captain = nearbyCaptains[0];
      setCaptain(captain);
    }

    if (!captain || !captain.location || !userLocation || !mountedRef.current) {
      logger.warn('Booking confirmation aborted: Missing data', { 
        captain: !!captain, 
        loc: !!captain?.location, 
        user: !!userLocation 
      });
      return;
    }

    clearSegments();
    setRideId(`RIDE_${Date.now()}`);
    useTrackingStore.setState({ baseFare: 0, extraFare: 0, totalFare: 0 });

    await runMovementStream(
      captain.location,
      userLocation,
      'captain_found',
      'original',
      () => {
        setStatus('captain_arrived');
        const snap = sessionIdRef.current;
        setTrackedTimeout(() => {
          if (!mountedRef.current || sessionIdRef.current !== snap) return;
          setStatus('otp_verification');
          setTrackedTimeout(() => {
            if (!mountedRef.current || sessionIdRef.current !== snap) return;
            startTrip();
          }, 2000);
        }, 1500);
      }
    );
  }, [runMovementStream]);

  const startTrip = useCallback(async () => {
    const { userLocation, clearSegments } = useTrackingStore.getState();
    if (!userLocation || !mountedRef.current) return;

    // Clear Captain-to-User polyline before starting the actual trip
    clearSegments();

    const randomDest = getRandomNearbyLocation(userLocation, 5);
    await runMovementStream(
      userLocation,
      randomDest,
      'ride_started',
      'original',
      () => {
        logger.info('Reached destination. Awaiting user decision.');
        // No automatic completion here! Vehicle stays alive in decision_pending status.
      }
    );
  }, [runMovementStream]);

  const cancelRide = useCallback(() => {
    logger.info('Cancelling ride...');
    if (stopStreamRef.current) stopStreamRef.current();
    if (etaIntervalRef.current) clearInterval(etaIntervalRef.current);
    sessionIdRef.current += 1;
    clearAllTimeouts();
    
    const { captainLocation, userLocation } = useTrackingStore.getState();
    cleanupRideSession();
    
    // Always ensure discovery is re-triggered after cancellation
    const discoveryOrigin = captainLocation || userLocation;
    if (discoveryOrigin) {
      triggerNearbyDiscovery(discoveryOrigin);
    }
  }, [clearAllTimeouts]);

  const extendRide = useCallback((extraKm: number) => {
    const state = useTrackingStore.getState();
    if (!state.captainLocation) return;

    logger.info(`Extending ride by ${extraKm} km.`);

    const lastSegment = state.segments[state.segments.length - 1];
    // Generate the extension polyline
    const extensionRoute = extendRoute(lastSegment.coordinates, extraKm);
    const newDest = extensionRoute[extensionRoute.length - 1];

    // Clear previous segments to avoid visual confusion
    state.clearSegments();
    useTrackingStore.setState({ isExtraPromptVisible: false });

    runMovementStream(
      state.captainLocation,
      newDest,
      'extra_route_active',
      'extension',
      () => {
        logger.info('Extended ride completed. Finalizing.');
        finalizeTrip();
      },
      extensionRoute
    );
  }, [runMovementStream]);

  const endRide = useCallback(() => {
    const { clearSegments } = useTrackingStore.getState();
    clearSegments(); // Clear immediately for UI responsiveness
    finalizeTrip();
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    startTracking((loc) => {
      if (!mountedRef.current) return;
      const state = useTrackingStore.getState();
      state.setUserLocation(loc);
      if (state.status === 'searching' && state.nearbyCaptains.length === 0) {
        setTrackedTimeout(() => {
          if (mountedRef.current) {
            const innerState = useTrackingStore.getState();
            innerState.setNearbyCaptains(generateNearbyTaxis(loc));
            innerState.setStatus('captains_nearby');
          }
        }, SEARCH_DELAY_MS);
      }
    });

    return () => {
      mountedRef.current = false;
      if (stopStreamRef.current) stopStreamRef.current();
      if (etaIntervalRef.current) clearInterval(etaIntervalRef.current);
      clearAllTimeouts();
    };
  }, [startTracking, setTrackedTimeout, clearAllTimeouts]);

  return { selectCaptain, confirmBooking, cancelRide, extendRide, endRide };
}
