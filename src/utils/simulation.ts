import { LatLng, Captain } from '../types';
import { MOCK_CAPTAINS } from '../mock/captains';
import { offsetLatLng } from './geo';

/**
 * Generates a list of mock taxis near a given user location.
 */
export const generateNearbyTaxis = (userLoc: LatLng): Captain[] => {
  const offsets = [
    { lat: 0.4, lng: -0.5 },
    { lat: -0.3, lng: 0.6 },
    { lat: 0.5, lng: 0.2 },
    { lat: -0.4, lng: -0.3 },
    { lat: 0.2, lng: -0.6 }
  ];

  return MOCK_CAPTAINS
    .map((cap, i) => ({
      ...cap,
      id: `taxi_${i}`,
      location: offsetLatLng(userLoc, offsets[i % offsets.length].lat, offsets[i % offsets.length].lng)
    }));
};
