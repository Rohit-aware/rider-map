import { LatLng } from '../../types';
import * as baseGeo from '../../utils/geo';

/**
 * Proxy for global geo utilities to ensure clean organization within the ride module.
 */
export const geo = {
  ...baseGeo,
};
