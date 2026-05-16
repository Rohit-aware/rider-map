import { LatLng } from '../../types';
import { fetchDirections } from '../../utils/directions';
import { buildFallbackRoute } from '../../mock/locationStream';
import { computeRouteDistanceMeters } from '../../utils/geo';

export interface RouteMetadata {
  coordinates: LatLng[];
  distanceMeters: number;
}

/**
 * Service for managing route data fetching and processing.
 */
export const RouteService = {
  async getRoute(origin: LatLng, destination: LatLng): Promise<RouteMetadata> {
    const directions = await fetchDirections(origin, destination);
    
    const coordinates = directions?.polyline && directions.polyline.length > 1
      ? directions.polyline
      : buildFallbackRoute(origin, destination);

    const distanceMeters = computeRouteDistanceMeters(coordinates);

    return {
      coordinates,
      distanceMeters,
    };
  }
};
