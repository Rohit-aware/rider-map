import { LatLng, Captain } from '../types';
import { MOCK_CAPTAINS } from '../mock/captains';
import { offsetLatLng } from './geo';

/**
 * Generates a list of mock taxis near a given user location.
 */
export const generateNearbyTaxis = (userLoc: LatLng): Captain[] => {
  const offsets = [
    { lat: 1.2, lng: -1.5 },
    { lat: -0.8, lng: 1.2 },
    { lat: 1.5, lng: 0.9 },
    { lat: -1.2, lng: -1.4 },
    { lat: 0.5, lng: -2.0 }
  ];

  return MOCK_CAPTAINS
    .map((cap, i) => ({
      ...cap,
      id: `taxi_${i}`,
      location: offsetLatLng(userLoc, offsets[i % offsets.length].lat, offsets[i % offsets.length].lng)
    }));
};
