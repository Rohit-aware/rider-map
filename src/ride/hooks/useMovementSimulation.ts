import { useRef, useCallback } from 'react';
import { useTrackingStore } from '../store/trackingStore';
import { createLocationStream } from '../../mock/locationStream';
import { GPS_UPDATE_INTERVAL_MS, COLORS } from '../../constants';
import { LatLng, RideStatus, RouteSegment } from '../../types';
import { movementEngine } from '../engines/MovementEngine';
import { routeLifecycleEngine } from '../engines/RouteLifecycleEngine';
import { calculateFare } from '../engines/FareEngine';
import { logger } from '../../utils/logger';

/**
 * Hook responsible for orchestrating the movement simulation.
 * Manages the location stream, ETA countdown, and state updates during a ride.
 * 
 * @returns An object containing `runSimulation` and `stopSimulation` functions.
 */
export function useMovementSimulation() {
  const stopStreamRef = useRef<(() => void) | null>(null);
  const sessionIdRef = useRef(0);
  const etaIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /**
   * Stops the active simulation stream and clears any running intervals.
   */
  const stopSimulation = useCallback(() => {
    if (stopStreamRef.current) {
      stopStreamRef.current();
      stopStreamRef.current = null;
    }
    if (etaIntervalRef.current) {
      clearInterval(etaIntervalRef.current);
      etaIntervalRef.current = null;
    }
    sessionIdRef.current += 1;
  }, []);

  const startEtaCountdown = useCallback(() => {
    if (etaIntervalRef.current) clearInterval(etaIntervalRef.current);
    etaIntervalRef.current = setInterval(() => {
      useTrackingStore.setState((s) => ({ eta: Math.max(0, s.eta - 1) }));
    }, 1000);
  }, []);

  /**
   * Starts a movement simulation along a specified route.
   * 
   * @param route - Array of coordinates defining the path.
   * @param totalDist - Total distance of the route in meters.
   * @param initialStatus - Initial ride status when starting the simulation.
   * @param segmentType - Type of the segment ('original' or 'extension').
   * @param onComplete - Optional callback when the simulation reaches the end.
   */
  const runSimulation = useCallback(async (
    route: LatLng[],
    totalDist: number,
    initialStatus: RideStatus,
    segmentType: 'pickup' | 'original' | 'extension' = 'original',
    onComplete?: () => void
  ) => {
    stopSimulation();
    
    const currentSession = sessionIdRef.current;
    movementEngine.reset();

    const totalEta = Math.round(totalDist / 5);

    const segmentId = `SEG_${Date.now()}`;
    const segment: RouteSegment = {
      id: segmentId,
      type: segmentType,
      coordinates: route,
      color: segmentType === 'pickup' ? COLORS.primary : (segmentType === 'original' ? COLORS.routeAhead : COLORS.accentOrange),
      travelledIndex: 0,
      completed: false,
    };

    const { addSegment, setStatus, setEta, setDistance, updateSegment } = useTrackingStore.getState();

    addSegment(segment);
    setStatus(initialStatus);
    setEta(totalEta);
    setDistance(totalDist);
    startEtaCountdown();

    const stopFn = createLocationStream(
      () => route,
      (loc, index) => {
        if (currentSession !== sessionIdRef.current) return;
        
        const state = useTrackingStore.getState();
        
        if (state.status === 'completed' || state.status === 'searching') {
          stopSimulation();
          return;
        }

        const progress = index / (route.length - 1);
        const distanceRemaining = Math.max(0, totalDist * (1 - progress));
        const etaRemaining = Math.max(0, totalEta * (1 - progress));
        
        const nextState = movementEngine.computeNextState(route, index);
        const nextStatus = routeLifecycleEngine.validateTransition(
          state.status,
          initialStatus,
          progress
        );

        updateSegment(segmentId, { travelledIndex: index });

        useTrackingStore.setState({
          captainLocation: nextState.location,
          captainBearing: nextState.bearing,
          status: nextStatus,
          distance: distanceRemaining,
          eta: Math.round(etaRemaining),
        });

        const isTripPhase = ['ride_started', 'approaching_destination', 'decision_pending', 'extra_route_active'].includes(nextStatus);
        if (isTripPhase) {
          const distanceCoveredKm = progress * (totalDist / 1000);
          const durationMins = progress * (totalEta / 60);
          const currentFare = calculateFare(distanceCoveredKm, durationMins, undefined, segmentType === 'extension');
          
          if (segmentType === 'extension') {
            useTrackingStore.setState({ 
              extraFare: currentFare, 
              totalFare: state.baseFare + currentFare 
            });
          } else {
            useTrackingStore.setState({ 
              baseFare: currentFare, 
              totalFare: currentFare 
            });
          }
        }

        if (index === route.length - 1) {
          stopSimulation();
          updateSegment(segmentId, { completed: true });
          setEta(0);
          setDistance(0);
          onComplete?.();
        }
      },
      GPS_UPDATE_INTERVAL_MS
    );

    stopStreamRef.current = stopFn;
  }, [stopSimulation, startEtaCountdown]);

  return { runSimulation, stopSimulation };
}
