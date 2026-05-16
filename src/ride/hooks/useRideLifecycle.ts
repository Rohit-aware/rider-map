import React, { useCallback, useEffect } from 'react';
import { useTrackingStore } from '../store/trackingStore';
import { useMovementSimulation } from './useMovementSimulation';
import { useRideCleanup } from './useRideCleanup';
import { useLocationTracking } from '../../hooks/useLocationTracking';
import { RouteService } from '../services/RouteService';
import { DiscoveryService } from '../services/DiscoveryService';
import { RideCompletionService } from '../services/RideCompletionService';
import { extendRoute } from '../utils/route';
import { geo } from '../utils/geo';
import { Captain } from '../../types';
import { TrackingBottomSheetRef } from '../components/TrackingBottomSheet';

/**
 * The single source of truth for the entire ride lifecycle.
 * Orchestrates searching, booking, simulation, and completion.
 * 
 * @returns An object containing functions to manage the ride lifecycle.
 */
export function useRideLifecycle() {
  const { runSimulation, stopSimulation } = useMovementSimulation();
  const { mountedRef, setTrackedTimeout, cancelAndReset } = useRideCleanup(stopSimulation);
  const { startTracking } = useLocationTracking();
  const sheetRef = React.useRef<TrackingBottomSheetRef>(null);

  const handleOpenSheet = useCallback(() => {
    try {
      sheetRef.current?.present();
    } catch (error) {
      console.log('error while opening sheet : ', error)
    }
  }, []);


  /**
   * Selects a captain from the nearby list.
   * 
   * @param captain - The captain object to select.
   */
  const selectCaptain = useCallback((captain: Captain) => {
    const { setCaptain, setStatus } = useTrackingStore.getState();
    setCaptain(captain);
    setStatus('captain_selected');
  }, []);


  const handleSelectCaptain = useCallback((captain: Captain) => {
    selectCaptain(captain);
  }, [selectCaptain]);

  /**
   * Starts the main trip from the user's location to a random nearby destination.
   */
  const startTrip = useCallback(async () => {
    const { userLocation, segments } = useTrackingStore.getState();
    if (!userLocation || !mountedRef.current) return;

    // Hide previous segments (pickup route) instead of removing them to prevent map glitches
    useTrackingStore.setState({
      segments: segments.map(s => ({ ...s, visualState: 'hidden', completed: true }))
    });
    const dest = geo.getRandomNearbyLocation(userLocation, 5);
    const routeData = await RouteService.getRoute(userLocation, dest);

    if (!mountedRef.current) return;

    await runSimulation(
      routeData.coordinates,
      routeData.distanceMeters,
      'ride_started',
      'original'
    );
  }, [runSimulation, mountedRef]);

  /**
   * Confirms the booking with the selected (or first available) captain.
   * Starts the simulation of the captain moving towards the user.
   */
  const confirmBooking = useCallback(async () => {
    // 1. Reset state for new booking session
    const { reset, userLocation, setRideId, setCaptain, setStatus, nearbyCaptains } = useTrackingStore.getState();
    let captain = useTrackingStore.getState().captain;
    
    reset();

    if (!captain && nearbyCaptains.length > 0) {
      captain = nearbyCaptains[0];
    }

    if (!captain?.location || !userLocation || !mountedRef.current) return;

    // 2. Setup session
    setRideId(`RIDE_${Date.now()}`);
    setCaptain(captain);
    useTrackingStore.setState({ userLocation });

    const routeData = await RouteService.getRoute(captain.location, userLocation);
    if (!mountedRef.current) return;

    await runSimulation(
      routeData.coordinates,
      routeData.distanceMeters,
      'captain_found',
      'pickup',
      () => {
        setStatus('captain_arrived');
        setTrackedTimeout(() => {
          if (!mountedRef.current) return;
          setStatus('otp_verification');
          setTrackedTimeout(() => {
            if (!mountedRef.current) return;
            startTrip();
          }, 2000);
        }, 1500);
      }
    );
  }, [runSimulation, startTrip, setTrackedTimeout, mountedRef]);

  /**
   * Extends the current ride by a specified distance.
   * 
   * @param km - Distance in kilometers to extend the ride.
   */
  const extendRide = useCallback(async (km: number) => {
    const { captainLocation, segments, setStatus } = useTrackingStore.getState();
    if (!captainLocation || segments.length === 0) return;

    const lastSegment = segments[segments.length - 1];
    const extendedCoords = extendRoute(lastSegment.coordinates, km);
    const totalDist = geo.computeRouteDistanceMeters(extendedCoords);

    // Hide previous segments (main trip) visually
    useTrackingStore.setState({
      segments: segments.map(s => ({ ...s, visualState: 'hidden', completed: true })),
      status: 'extra_route_active'
    });

    await runSimulation(
      extendedCoords,
      totalDist,
      'extra_route_active',
      'extension',
      () => {
        RideCompletionService.finalizeTrip(cancelAndReset);
      }
    );
  }, [runSimulation, cancelAndReset]);

  /**
   * Ends the current ride immediately and finalizes the trip.
   */
  const endRide = useCallback(() => {
    RideCompletionService.finalizeTrip(cancelAndReset);
  }, [cancelAndReset]);

  // Initialize background location tracking and auto-discovery
  useEffect(() => {
    startTracking((loc) => {
      if (!mountedRef.current) return;
      const state = useTrackingStore.getState();
      state.setUserLocation(loc);

      if (state.status === 'searching' && state.nearbyCaptains.length === 0) {
        DiscoveryService.triggerDiscovery(loc);
      }
    });
  }, [startTracking, mountedRef]);

  return {
    selectCaptain,
    confirmBooking,
    cancelRide: cancelAndReset,
    extendRide,
    endRide,
    sheetRef,
    handleOpenSheet,
    handleSelectCaptain,
  };
}
