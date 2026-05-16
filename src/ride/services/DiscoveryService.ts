import { LatLng } from '../../types';
import { generateNearbyTaxis } from '../../utils/simulation';
import { useTrackingStore } from '../store/trackingStore';
import { SEARCH_DELAY_MS } from '../../constants';

/**
 * Service for managing nearby captain discovery logic.
 */
export const DiscoveryService = {
  triggerDiscovery(location: LatLng) {
    const { setNearbyCaptains, setStatus, status } = useTrackingStore.getState();
    
    // Only trigger if we are in a state that expects discovery
    if (status !== 'searching' && status !== 'completed') return;

    if (status === 'completed') {
        setStatus('searching');
    }

    setTimeout(() => {
      const captains = generateNearbyTaxis(location);
      setNearbyCaptains(captains);
      setStatus('captains_nearby');
    }, SEARCH_DELAY_MS);
  }
};
