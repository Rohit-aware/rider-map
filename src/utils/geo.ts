import { LatLng } from '../types';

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

export function lerpLatLng(from: LatLng, to: LatLng, t: number): LatLng {
  'worklet';
  return {
    latitude: from.latitude + (to.latitude - from.latitude) * t,
    longitude: from.longitude + (to.longitude - from.longitude) * t,
  };
}

export function normalizeAngle(angle: number): number {
  'worklet';
  let a = angle % 360;
  if (a < 0) a += 360;
  return a;
}

export function getShortestAngleDelta(from: number, to: number): number {
  'worklet';
  const diff = (to - from + 180) % 360 - 180;
  return diff < -180 ? diff + 360 : diff;
}

export function lerpBearing(from: number, to: number, t: number): number {
  'worklet';
  const delta = getShortestAngleDelta(from, to);
  return normalizeAngle(from + delta * t);
}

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

export function formatEta(seconds: number): string {
  const roundedSeconds = Math.round(seconds);
  if (roundedSeconds < 60) return `${roundedSeconds}s`;
  const mins = Math.round(roundedSeconds / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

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

export function computeRouteDistanceMeters(coords: LatLng[]): number {
  return coords.reduce((acc, pt, i) => {
    if (i === 0) return acc;
    return acc + getDistanceMeters(coords[i - 1], pt);
  }, 0);
}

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

export function getRandomNearbyLocation(center: LatLng, distanceKm: number): LatLng {
  const radius = distanceKm / 111;
  const angle = Math.random() * Math.PI * 2;
  const r = radius * (0.8 + Math.random() * 0.4);
  return {
    latitude: center.latitude + r * Math.sin(angle),
    longitude: center.longitude + r * Math.cos(angle) / Math.cos(center.latitude * Math.PI / 180),
  };
}
