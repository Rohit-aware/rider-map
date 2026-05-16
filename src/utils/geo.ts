import { LatLng } from '../types';

/**
 * Calculates the initial bearing (azimuth) from one point to another.
 * 
 * @param from - Starting coordinates.
 * @param to - Destination coordinates.
 * @returns The bearing in degrees (0-360).
 */
export function getBearing(from: LatLng, to: LatLng): number {
  'worklet'
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const dLng = toRad(to.longitude - from.longitude);
  const fromLat = toRad(from.latitude);
  const toLat = toRad(to.latitude);
  const y = Math.sin(dLng) * Math.cos(toRad(to.latitude));
  const x =
    Math.cos(fromLat) * Math.sin(toLat) -
    Math.sin(fromLat) * Math.cos(toLat) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Calculates a predictive bearing by looking ahead on a route from the current location.
 * Useful for smooth rotation transitions during movement.
 * 
 * @param routePoints - Array of coordinates defining the route.
 * @param currentIndex - Current index in the routePoints array.
 * @param currentLocation - Current precise location.
 * @param lookaheadMeters - Distance in meters to look ahead for the target bearing.
 * @returns The target bearing in degrees.
 */
export function getPredictiveBearing(
  routePoints: LatLng[],
  currentIndex: number,
  currentLocation: LatLng,
  lookaheadMeters: number = 20
): number {
  if (currentIndex >= routePoints.length - 1) {
    if (routePoints.length >= 2) {
      return getBearing(routePoints[routePoints.length - 2], routePoints[routePoints.length - 1]);
    }
    return 0;
  }

  let distanceAccumulated = 0;
  let targetPoint = routePoints[currentIndex + 1];

  distanceAccumulated += getDistanceMeters(currentLocation, targetPoint);

  if (distanceAccumulated >= lookaheadMeters) {
    return getBearing(currentLocation, targetPoint);
  }

  for (let i = currentIndex + 1; i < routePoints.length - 1; i++) {
    const pt1 = routePoints[i];
    const pt2 = routePoints[i + 1];
    const segmentDist = getDistanceMeters(pt1, pt2);

    if (distanceAccumulated + segmentDist >= lookaheadMeters) {
      const remainingDist = lookaheadMeters - distanceAccumulated;
      const progress = remainingDist / segmentDist;
      targetPoint = lerpLatLng(pt1, pt2, progress);
      break;
    }

    distanceAccumulated += segmentDist;
    targetPoint = pt2;
  }

  return getBearing(currentLocation, targetPoint);
}

/**
 * Calculates the Haversine distance between two points in meters.
 * 
 * @param from - Starting coordinates.
 * @param to - Destination coordinates.
 * @returns The distance in meters.
 */
export function getDistanceMeters(from: LatLng, to: LatLng): number {
  'worklet';
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(to.latitude - from.latitude);
  const dLng = toRad(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.latitude)) *
    Math.cos(toRad(to.latitude)) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Linearly interpolates between two sets of coordinates.
 * 
 * @param from - Starting coordinates.
 * @param to - Ending coordinates.
 * @param t - Interpolation factor (0.0 to 1.0).
 * @returns The interpolated coordinates.
 */
export function lerpLatLng(from: LatLng, to: LatLng, t: number): LatLng {
  'worklet';
  return {
    latitude: from.latitude + (to.latitude - from.latitude) * t,
    longitude: from.longitude + (to.longitude - from.longitude) * t,
  };
}

/**
 * Normalizes an angle to the range [0, 360).
 * 
 * @param angle - The angle in degrees.
 * @returns The normalized angle.
 */
export function normalizeAngle(angle: number): number {
  'worklet';
  let a = angle % 360;
  if (a < 0) a += 360;
  return a;
}

/**
 * Calculates the shortest difference between two angles.
 * 
 * @param from - Starting angle in degrees.
 * @param to - Target angle in degrees.
 * @returns The shortest signed delta in degrees.
 */
export function getShortestAngleDelta(from: number, to: number): number {
  'worklet';
  const diff = (to - from + 180) % 360 - 180;
  return diff < -180 ? diff + 360 : diff;
}

/**
 * Linearly interpolates between two bearings using the shortest path.
 * 
 * @param from - Starting bearing in degrees.
 * @param to - Ending bearing in degrees.
 * @param t - Interpolation factor (0.0 to 1.0).
 * @returns The interpolated bearing.
 */
export function lerpBearing(from: number, to: number, t: number): number {
  'worklet';
  const delta = getShortestAngleDelta(from, to);
  return normalizeAngle(from + delta * t);
}

/**
 * Offsets a location by a specified distance in kilometers.
 * 
 * @param center - The base coordinates.
 * @param latOffsetKm - Latitude offset in kilometers.
 * @param lngOffsetKm - Longitude offset in kilometers.
 * @returns The offset coordinates.
 */
export function offsetLatLng(
  center: LatLng,
  latOffsetKm: number,
  lngOffsetKm: number,
): LatLng {
  const R = 6371;
  return {
    latitude: center.latitude + (latOffsetKm / R) * (180 / Math.PI),
    longitude:
      center.longitude +
      ((lngOffsetKm / R) * (180 / Math.PI)) /
      Math.cos((center.latitude * Math.PI) / 180),
  };
}

/**
 * Formats a duration in seconds into a human-readable ETA string.
 * 
 * @param seconds - Duration in seconds.
 * @returns A formatted string (e.g., "12s", "5 min", "1h 20m").
 */
export function formatEta(seconds: number): string {
  const roundedSeconds = Math.round(seconds);
  if (roundedSeconds < 60) return `${roundedSeconds}s`;
  const mins = Math.round(roundedSeconds / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
}

/**
 * Formats a distance in meters into a human-readable string.
 * 
 * @param meters - Distance in meters.
 * @returns A formatted string (e.g., "500m", "1.2km").
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * Decodes a Google Maps encoded polyline string into an array of coordinates.
 * 
 * @param encoded - The encoded polyline string.
 * @returns An array of LatLng coordinates.
 */
export function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    let b: number;
    let shift = 0;
    let result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;
    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;
    points.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
  }
  return points;
}

/**
 * Computes the total distance of a route defined by an array of coordinates.
 * 
 * @param coords - Array of coordinates.
 * @returns Total distance in meters.
 */
export function computeRouteDistanceMeters(coords: LatLng[]): number {
  return coords.reduce((acc, pt, i) => {
    if (i === 0) return acc;
    return acc + getDistanceMeters(coords[i - 1], pt);
  }, 0);
}

/**
 * Simplifies a polyline using the Douglas-Peucker algorithm.
 * 
 * @param points - Array of coordinates.
 * @param epsilon - Distance tolerance.
 * @returns A simplified array of coordinates.
 */
export function simplifyPolyline(points: LatLng[], epsilon: number): LatLng[] {
  if (points.length <= 2) return points;

  let maxDist = 0;
  let maxIdx = 0;
  const start = points[0];
  const end = points[points.length - 1];

  for (let i = 1; i < points.length - 1; i++) {
    const d = perpendicularDistance(points[i], start, end);
    if (d > maxDist) {
      maxDist = d;
      maxIdx = i;
    }
  }

  if (maxDist > epsilon) {
    const left = simplifyPolyline(points.slice(0, maxIdx + 1), epsilon);
    const right = simplifyPolyline(points.slice(maxIdx), epsilon);
    return [...left.slice(0, -1), ...right];
  }

  return [start, end];
}

function perpendicularDistance(point: LatLng, lineStart: LatLng, lineEnd: LatLng): number {
  const dx = lineEnd.longitude - lineStart.longitude;
  const dy = lineEnd.latitude - lineStart.latitude;

  if (dx === 0 && dy === 0) {
    return Math.sqrt(
      (point.latitude - lineStart.latitude) ** 2 +
      (point.longitude - lineStart.longitude) ** 2,
    );
  }

  const t = Math.max(
    0,
    Math.min(
      1,
      ((point.longitude - lineStart.longitude) * dx +
        (point.latitude - lineStart.latitude) * dy) /
      (dx * dx + dy * dy),
    ),
  );

  const projLat = lineStart.latitude + t * dy;
  const projLng = lineStart.longitude + t * dx;

  return Math.sqrt(
    (point.latitude - projLat) ** 2 + (point.longitude - projLng) ** 2,
  );
}

/**
 * Generates a random coordinate within a specified distance from a center point.
 * 
 * @param center - The center coordinates.
 * @param distanceKm - The maximum distance in kilometers.
 * @returns A random nearby coordinate.
 */
export function getRandomNearbyLocation(center: LatLng, distanceKm: number): LatLng {
  const radius = distanceKm / 111;
  const angle = Math.random() * Math.PI * 2;
  const r = radius * (0.8 + Math.random() * 0.4);
  return {
    latitude: center.latitude + r * Math.sin(angle),
    longitude: center.longitude + r * Math.cos(angle) / Math.cos(center.latitude * Math.PI / 180),
  };
}

/**
 * Computes a destination point given a start point, distance, and bearing.
 * 
 * @param start - Starting coordinates.
 * @param distanceKm - Distance to travel in kilometers.
 * @param bearingDegrees - Bearing in degrees.
 * @returns The destination coordinates.
 */
export function computeDestinationPoint(
  start: LatLng,
  distanceKm: number,
  bearingDegrees: number
): LatLng {
  const R = 6371; // Earth's radius in km
  const brng = (bearingDegrees * Math.PI) / 180;
  const lat1 = (start.latitude * Math.PI) / 180;
  const lon1 = (start.longitude * Math.PI) / 180;

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(distanceKm / R) +
      Math.cos(lat1) * Math.sin(distanceKm / R) * Math.cos(brng)
  );

  const lon2 =
    lon1 +
    Math.atan2(
      Math.sin(brng) * Math.sin(distanceKm / R) * Math.cos(lat1),
      Math.cos(distanceKm / R) - Math.sin(lat1) * Math.sin(lat2)
    );

  return {
    latitude: (lat2 * 180) / Math.PI,
    longitude: (lon2 * 180) / Math.PI,
  };
}

