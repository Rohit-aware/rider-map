import { LatLng, RideStatus } from '../../types';

/**
 * Single responsibility: Determine status transitions based on simulation progress.
 * Follows the strict product lifecycle requirements.
 */
export class RouteLifecycleEngine {
  /**
   * Determines the next ride status based on current status and progress.
   * 
   * @param currentStatus - The current status of the ride.
   * @param initialStatus - The status when the current route segment started.
   * @param progress - Current progress along the route (0.0 to 1.0).
   * @returns The validated next ride status.
   */
  validateTransition(
    currentStatus: RideStatus,
    initialStatus: RideStatus,
    progress: number
  ): RideStatus {
    if (initialStatus === 'captain_found') {
      if (progress >= 1.0) return 'captain_arrived';
      return 'captain_arriving';
    }

    if (initialStatus === 'ride_started') {
      if (progress >= 1.0) return 'decision_pending';
      if (progress >= 0.9) return 'approaching_destination';
      return 'ride_started';
    }

    if (initialStatus === 'extra_route_active') {
      if (progress >= 1.0) return 'completed';
      return 'extra_route_active';
    }

    return currentStatus;
  }
}

export const routeLifecycleEngine = new RouteLifecycleEngine();
