import { LatLng } from '../../types';
import { getBearing } from '../../utils/geo';

export interface MovementState {
  location: LatLng;
  bearing: number;
}

/**
 * Single responsibility: Calculate the next movement state (location and bearing)
 * based on the current progress on a route.
 */
export class MovementEngine {
  private lastLocation: LatLng | null = null;

  /**
   * Resets the engine's internal state (e.g., last location).
   */
  reset() {
    this.lastLocation = null;
  }

  /**
   * Calculates the next movement state based on the current progress on a route.
   * 
   * @param route - Array of coordinates defining the path.
   * @param currentIndex - Current index in the route.
   * @returns The next location and bearing.
   */
  computeNextState(route: LatLng[], currentIndex: number): MovementState {
    const currentLocation = route[currentIndex];
    let bearing = 0;

    if (this.lastLocation) {
      bearing = getBearing(this.lastLocation, currentLocation);
    } else if (currentIndex < route.length - 1) {
      bearing = getBearing(currentLocation, route[currentIndex + 1]);
    }

    this.lastLocation = currentLocation;

    return {
      location: currentLocation,
      bearing,
    };
  }
}

export const movementEngine = new MovementEngine();
