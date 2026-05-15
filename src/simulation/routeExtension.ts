import { LatLng } from '../types';
import { getBearing, offsetLatLng } from '../utils/geo';

/**
 * Generates a realistic route continuation starting from the last point of a polyline.
 * Uses the final tangent to preserve directionality and adds slight curvature.
 */
export function extendRoute(
  originalRoute: LatLng[],
  distanceKm: number,
  pointsCount: number = 20
): LatLng[] {
  if (originalRoute.length < 2) return [];

  const lastPt = originalRoute[originalRoute.length - 1];
  const secondLastPt = originalRoute[originalRoute.length - 2];
  
  // Calculate final tangent bearing
  const baseBearing = getBearing(secondLastPt, lastPt);
  
  const extension: LatLng[] = [];
  let currentLoc = lastPt;
  let currentBearing = baseBearing;
  
  const stepDistKm = distanceKm / pointsCount;

  for (let i = 1; i <= pointsCount; i++) {
    // Add slight random curvature to make it feel like a real road
    // Max deviation of 5 degrees per step
    const curvature = (Math.random() - 0.5) * 10;
    currentBearing += curvature;
    
    // Calculate next point
    const nextPt = movePoint(currentLoc, currentBearing, stepDistKm);
    extension.push(nextPt);
    currentLoc = nextPt;
  }

  return extension;
}

/**
 * Helper to move a point by distance and bearing.
 */
function movePoint(start: LatLng, bearing: number, distanceKm: number): LatLng {
  const R = 6371; // Earth radius
  const brng = (bearing * Math.PI) / 180;
  const dist = distanceKm / R;
  
  const lat1 = (start.latitude * Math.PI) / 180;
  const lon1 = (start.longitude * Math.PI) / 180;

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(dist) +
      Math.cos(lat1) * Math.sin(dist) * Math.cos(brng)
  );
  
  const lon2 = lon1 + Math.atan2(
    Math.sin(brng) * Math.sin(dist) * Math.cos(lat1),
    Math.cos(dist) - Math.sin(lat1) * Math.sin(lat2)
  );

  return {
    latitude: (lat2 * 180) / Math.PI,
    longitude: (lon2 * 180) / Math.PI,
  };
}
