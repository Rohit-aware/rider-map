import { LatLng } from '../types';
import { GPS_UPDATE_INTERVAL_MS } from '../constants';

export type LocationUpdateCallback = (
  location: LatLng,
  index: number,
  bearing: number
) => void;

export function createLocationStream(
  getRoutePoints: () => LatLng[],
  onUpdate: LocationUpdateCallback,
  intervalMs: number = GPS_UPDATE_INTERVAL_MS,
): () => void {
  let currentIndex = 0;
  let stopped = false;
  let timeoutHandle: ReturnType<typeof setTimeout>;

  const tick = () => {
    if (stopped) return;

    const routePoints = getRoutePoints();
    if (currentIndex >= routePoints.length) {
      // Don't stop the stream, just wait for potential new points (Extra KM)
      timeoutHandle = setTimeout(tick, intervalMs);
      return;
    }

    const currentLocation = routePoints[currentIndex];
    onUpdate(currentLocation, currentIndex, 0);

    currentIndex++;
    timeoutHandle = setTimeout(tick, intervalMs);
  };

  timeoutHandle = setTimeout(tick, 500);

  return () => {
    stopped = true;
    if (timeoutHandle) clearTimeout(timeoutHandle);
  };
}


export function buildFallbackRoute(from: LatLng, to: LatLng): LatLng[] {
  const steps = 40;
  const points: LatLng[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const invT = 1 - t;

    points.push({
      latitude: invT * from.latitude + t * to.latitude,
      longitude: invT * from.longitude + t * to.longitude,
    });
  }

  return points;
}
