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
    const state = useTrackingStore.getState();
    
    if (state.status === 'completed') {
      logger.warn('Trip already completed, skipping double finalization.');
      return;
    }

    logger.info('Finalizing trip...');
    
    useTrackingStore.setState({ 
      status: 'completed',
    });

    // Delay cleanup to allow UI to reflect final state
    setTimeout(() => {
      const currentState = useTrackingStore.getState();
      if (currentState.status !== 'completed') return;

      logger.info('[Finalize] Executing delayed cleanup');
      
      const { userLocation, reset, segments } = useTrackingStore.getState();

      // 1. Visual "whiteout" to prevent native polyline glitches
      if (segments.length > 0) {
        useTrackingStore.setState({
          segments: segments.map(s => ({ ...s, color: '#FFFFFF', visualState: 'hidden' }))
        });
      }

      // 2. Final Reset after whiteout bridge sync
      setTimeout(() => {
        reset(); // Status becomes 'searching'
        
        // Use the final location (userLocation at destination) to find new cabs
        if (userLocation) {
          useTrackingStore.setState({ userLocation });
          DiscoveryService.triggerDiscovery(userLocation);
        }

        cleanupCallback?.();
      }, 100);
    }, 2000);
  }
};
