import { useTrackingStore } from '../../store/trackingStore';
import { generateNearbyTaxis } from '../../utils/simulation';
import { SEARCH_DELAY_MS } from '../../constants';
import { logger } from '../../utils/logger';

let discoveryTimeout: ReturnType<typeof setTimeout> | null = null;

export const triggerNearbyDiscovery = (location: { latitude: number; longitude: number }) => {
  logger.info('Triggering nearby cab discovery...');
  const { setNearbyCaptains, setStatus } = useTrackingStore.getState();
  
  if (discoveryTimeout) {
    clearTimeout(discoveryTimeout);
  }

  setStatus('searching');
  
  discoveryTimeout = setTimeout(() => {
    const captains = generateNearbyTaxis(location);
    setNearbyCaptains(captains);
    setStatus('captains_nearby');
    logger.info(`Discovery complete. Found ${captains.length} captains.`);
    discoveryTimeout = null;
  }, SEARCH_DELAY_MS);
};
