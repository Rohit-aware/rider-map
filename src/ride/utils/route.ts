import { LatLng } from '../../types';
import { getBearing, computeDestinationPoint } from '../../utils/geo';

/**
 * Extends a route by a given distance in the direction of the last segment.
 */
export const extendRoute = (originalRoute: LatLng[], distanceKm: number): LatLng[] => {
  if (originalRoute.length < 2) return originalRoute;

  const lastPoint = originalRoute[originalRoute.length - 1];
  const secondLastPoint = originalRoute[originalRoute.length - 2];

  const bearing = getBearing(secondLastPoint, lastPoint);
  
  // Create points every 100m for a smooth extension
  const points: LatLng[] = [lastPoint];
  const stepCount = Math.ceil(distanceKm * 10); // 10 steps per km
  const stepDistance = distanceKm / stepCount;

  for (let i = 1; i <= stepCount; i++) {
    const nextPoint = computeDestinationPoint(
      points[i - 1],
      stepDistance,
      bearing
    );
    points.push(nextPoint);
  }

  return points;
};
