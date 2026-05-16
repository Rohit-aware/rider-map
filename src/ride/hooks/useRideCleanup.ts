import { useRef, useEffect, useCallback } from 'react';
import { useTrackingStore } from '../store/trackingStore';
import { DiscoveryService } from '../services/DiscoveryService';

/**
 * Hook responsible for cleaning up the ride simulation module.
 * Handles unmount protection and session resets.
 */
export function useRideCleanup(stopSimulation: () => void) {
  const mountedRef = useRef(false);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  /**
   * Registers a timeout that is automatically cleared on unmount or manual cleanup.
   * 
   * @param fn - The function to execute.
   * @param delay - The delay in milliseconds.
   * @returns The timeout ID.
   */
  const setTrackedTimeout = useCallback((fn: () => void, delay: number) => {
    const id = setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter(t => t !== id);
      fn();
    }, delay);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  /**
   * Clears all registered timeouts.
   */
  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopSimulation();
      clearAllTimeouts();
    };
  }, [stopSimulation, clearAllTimeouts]);

  /**
   * Cancels the active simulation, clears all timeouts, resets the tracking store,
   * and triggers a new discovery cycle at the final location.
   */
  const cancelAndReset = useCallback(() => {
    stopSimulation();
    clearAllTimeouts();
    
    const { segments, captainLocation, userLocation, reset, hideSegments } = useTrackingStore.getState();
    const finalLoc = captainLocation || userLocation;
 
    // 1. Visual Hide: Update state to mark segments as hidden/white
    // This forces the native map to "stop drawing" while component is still mounted
    if (segments.length > 0) {
      hideSegments();
    }
 
    // 2. Native Sync & Purge: Increased delay (500ms) for reliable bridge synchronization
    setTimeout(() => {
      reset();
      if (finalLoc) {
        useTrackingStore.setState({ userLocation: finalLoc });
        DiscoveryService.triggerDiscovery(finalLoc);
      }
    }, 500);
  }, [stopSimulation, clearAllTimeouts]);

  return { 
    mountedRef, 
    setTrackedTimeout, 
    clearAllTimeouts, 
    cancelAndReset 
  };
}
