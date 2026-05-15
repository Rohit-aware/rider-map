import { useTrackingStore } from '../../store/trackingStore';
import { logger } from '../../utils/logger';

export const cleanupRideSession = () => {
  logger.info('Cleaning up ride session...');
  const { userLocation, reset } = useTrackingStore.getState();
  reset();
  
  // Restore user location after reset to ensure booking can continue
  if (userLocation) {
    useTrackingStore.setState({ userLocation });
  }
};
