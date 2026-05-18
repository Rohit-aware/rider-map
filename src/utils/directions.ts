import { GOOGLE_MAPS_API_KEY } from '../constants';
import { LatLng } from '../types';
import { decodePolyline, simplifyPolyline } from './geo';
import { logger } from './logger';

export interface DirectionsResult {
  polyline: LatLng[];
  distanceMeters: number;
  durationSeconds: number;
}

async function withRetry<T>(fn: () => Promise<T | null>, retries = 2): Promise<T | null> {
  for (let i = 0; i < retries; i++) {
    try {
      const result = await fn();
      if (result) return result;
    } catch (e) {
      if (i === retries - 1) throw e;
    }
    // Small backoff
    await new Promise(r => setTimeout(r, 500 * (i + 1)));
  }
  return null;
}

export async function fetchDirections(
  origin: LatLng,
  destination: LatLng,
): Promise<DirectionsResult | null> {
  // Try Google with retry
  const google = await withRetry(() => fetchGoogleDirections(origin, destination));
  if (google) return google;

  logger.warn('[Directions] Google failed (all retries), trying OSRM...');
  
  // Try OSRM with retry
  const osrm = await withRetry(() => fetchOSRMDirections(origin, destination));
  if (osrm) return osrm;

  logger.error('[Directions] Both Google and OSRM failed after all retries');
  return null;
}

interface GoogleDirectionsResponse {
  status: string;
  error_message?: string;
  routes: Array<{
    overview_polyline: { points: string };
    legs: Array<{
      distance: { value: number };
      duration: { value: number };
    }>;
  }>;
}

interface OSRMDirectionsResponse {
  code: string;
  message?: string;
  routes: Array<{
    geometry: string;
    distance: number;
    duration: number;
  }>;
}

async function fetchGoogleDirections(
  origin: LatLng,
  destination: LatLng,
): Promise<DirectionsResult | null> {
  const url =
    `https://maps.googleapis.com/maps/api/directions/json` +
    `?origin=${origin.latitude},${origin.longitude}` +
    `&destination=${destination.latitude},${destination.longitude}` +
    `&mode=driving` +
    `&key=${GOOGLE_MAPS_API_KEY}`;

  try {
    const res = await fetch(url);
    const json = (await res.json()) as GoogleDirectionsResponse;

    if (json.status !== 'OK' || !json.routes?.length) {
      logger.warn('[Directions] Google API error', { status: json.status, message: json.error_message });
      return null;
    }

    const route = json.routes[0];
    const leg = route.legs[0];
    const encoded = route.overview_polyline.points;
    const polyline = decodePolyline(encoded);

    return {
      polyline,
      distanceMeters: leg.distance.value,
      durationSeconds: leg.duration.value,
    };
  } catch (err) {
    console.warn('[Directions] Google fetch error:', err);
    return null;
  }
}

async function fetchOSRMDirections(
  origin: LatLng,
  destination: LatLng,
): Promise<DirectionsResult | null> {
  const coords = `${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}`;
  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=polyline`;

  try {
    const res = await fetch(url);
    const json = (await res.json()) as OSRMDirectionsResponse;

    if (json.code !== 'Ok' || !json.routes?.length) {
      logger.warn('[Directions] OSRM API error', { code: json.code, message: json.message });
      return null;
    }

    const route = json.routes[0];
    const rawPolyline = decodePolyline(route.geometry);

    const polyline = rawPolyline.length > 500
      ? simplifyPolyline(rawPolyline, 0.0003)
      : rawPolyline;

    logger.info(
      `[Directions] OSRM route: ${rawPolyline.length} → ${polyline.length} points, ` +
      `${(route.distance / 1000).toFixed(1)}km, ` +
      `${Math.round(route.duration / 60)}min`,
    );

    return {
      polyline,
      distanceMeters: route.distance,
      durationSeconds: route.duration,
    };
  } catch (err) {
    console.warn('[Directions] OSRM fetch error:', err);
    return null;
  }
}
