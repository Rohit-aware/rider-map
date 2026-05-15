import { useTrackingStore } from '../../store/trackingStore';
import { cleanupRideSession } from '../cleanup/CleanupService';
import { triggerNearbyDiscovery } from '../nearbyDiscovery/DiscoveryTrigger';
import { logger } from '../../utils/logger';
export const finalizeTrip = () => {
  const state = useTrackingStore.getState();
  if (state.status === 'completed') return;

  logger.info('Finalizing trip...');
  
  const finalLocation = state.captainLocation || state.userLocation;
  
  // 1. Set final status and clear segments immediately (atomic update)
  useTrackingStore.setState({ 
    status: 'completed',
    segments: [],
    activeSegmentIndex: 0,
    travelledIndex: 0
  });

  // 2. Clear session after a short delay to allow UI to show final fare
  setTimeout(() => {
    // Only proceed if we are still in the completed state (hasn't been reset/cancelled)
    if (useTrackingStore.getState().status !== 'completed') return;

    cleanupRideSession();
    
    // 3. Start discovery at the destination
    if (finalLocation) {
      triggerNearbyDiscovery(finalLocation);
    }
  }, 2000);
};
