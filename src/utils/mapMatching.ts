import { LatLng } from '../types';
import { getDistanceMeters } from './geo';
import { getSplinePoint, getSplineTangent } from './spline';

export interface PathGeometry {
  points: LatLng[];
  cumulativeDistances: number[];
  totalDistance: number;
}

/**
 * Builds a searchable path geometry from a list of coordinates.
 */
export function buildPathGeometry(points: LatLng[]): PathGeometry {
  if (points.length === 0) return { points: [], cumulativeDistances: [], totalDistance: 0 };

  const cumulativeDistances = [0];
  let totalDistance = 0;

  for (let i = 1; i < points.length; i++) {
    const dist = getDistanceMeters(points[i - 1], points[i]);
    totalDistance += dist;
    cumulativeDistances.push(totalDistance);
  }

  return { points, cumulativeDistances, totalDistance };
}

/**
 * Maps a 2D GPS coordinate to a 1D distance along the path.
 */
export function projectToPath(geometry: PathGeometry, location: LatLng): number {
  'worklet';
  const { points, cumulativeDistances } = geometry;
  if (points.length < 2) return 0;

  let minDistance = Infinity;
  let bestProgress = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    const startDist = cumulativeDistances[i];
    const segDist = cumulativeDistances[i + 1] - startDist;

    if (segDist === 0) continue;

    // Projection math
    const dx = end.longitude - start.longitude;
    const dy = end.latitude - start.latitude;
    const lengthSq = dx * dx + dy * dy;

    let t = ((location.longitude - start.longitude) * dx + (location.latitude - start.latitude) * dy) / lengthSq;
    t = Math.max(0, Math.min(1, t));

    const projLat = start.latitude + t * dy;
    const projLng = start.longitude + t * dx;

    const distToProj = getDistanceMeters(location, { latitude: projLat, longitude: projLng });

    if (distToProj < minDistance) {
      minDistance = distToProj;
      bestProgress = startDist + (t * segDist);
    }
  }

  return bestProgress;
}

/**
 * Extracts position and bearing from a path at a specific distance.
 */
export function getPathStateAt(geometry: PathGeometry, distance: number): { location: LatLng; bearing: number } {
  'worklet';
  const { points, cumulativeDistances, totalDistance } = geometry;

  if (distance <= 0) return { location: points[0], bearing: 0 };
  if (distance >= totalDistance) return { location: points[points.length - 1], bearing: 0 };

  let segIdx = 0;
  for (let i = 0; i < cumulativeDistances.length - 1; i++) {
    if (distance >= cumulativeDistances[i] && distance < cumulativeDistances[i + 1]) {
      segIdx = i;
      break;
    }
  }

  const t = (distance - cumulativeDistances[segIdx]) / (cumulativeDistances[segIdx + 1] - cumulativeDistances[segIdx]);

  return {
    location: getSplinePoint(points, segIdx, t),
    bearing: getSplineTangent(points, segIdx, t),
  };
}
