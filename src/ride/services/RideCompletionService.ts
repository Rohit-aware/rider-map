import { useTrackingStore } from '../store/trackingStore';
import { DiscoveryService } from '../services/DiscoveryService';
import { logger } from '../../utils/logger';

/**
 * Service for final trip finalization and cleanup orchestration.
 */
export const RideCompletionService = {
  /**
   * Finalizes the current trip and schedules a full session cleanup.
   * 
   * @param cleanupCallback - Optional callback for additional cleanup logic.
   */
  finalizeTrip(cleanupCallback?: () => void) {
    logger.info('Starting rating flow...');
    
    useTrackingStore.setState({ 
      status: 'rating_pending',
    });
  },

  /**
   * Performs the final cleanup after rating or skip.
   */
  performCleanup(cleanupCallback?: () => void) {
    const { userLocation, captainLocation, reset, segments, hideSegments } = useTrackingStore.getState();
    const finalLoc = captainLocation || userLocation;

    if (segments.length > 0) {
      hideSegments();
    }

    setTimeout(() => {
      reset();
      if (finalLoc) {
        useTrackingStore.setState({ userLocation: finalLoc });
        DiscoveryService.triggerDiscovery(finalLoc);
      }
      cleanupCallback?.();
    }, 500);
  }
};
