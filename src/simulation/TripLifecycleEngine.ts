import { RideStatus, LatLng } from '../types';
import { getDistanceMeters } from '../utils/geo';
import { logger } from '../utils/logger';

export interface TripLifecycleConfig {
  destinationProximityThresholdMeters: number;
}

const DEFAULT_CONFIG: TripLifecycleConfig = {
  destinationProximityThresholdMeters: 100,
};

export class TripLifecycleEngine {
  private config: TripLifecycleConfig;

  constructor(config: Partial<TripLifecycleConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  public validateTransition(
    currentStatus: RideStatus,
    nextStatus: RideStatus,
    currentLocation: LatLng,
    destination: LatLng | null,
    progress: number
  ): RideStatus {
    if (!destination) return currentStatus;

    const distanceToDestination = getDistanceMeters(currentLocation, destination);
    const isNearDestination = distanceToDestination <= this.config.destinationProximityThresholdMeters;

    switch (currentStatus) {
      case 'ride_started':
        if (progress >= 1.0 || distanceToDestination < 20) {
          logger.info('Destination reached directly from ride_started. Decision pending.');
          return 'decision_pending';
        }
        if (isNearDestination || progress >= 0.9) {
          logger.info('Destination proximity reached. Transitioning to approaching_destination.');
          return 'approaching_destination';
        }
        return 'ride_started';

      case 'approaching_destination':
        if (progress >= 1.0 || distanceToDestination < 20) {
          logger.info('Destination reached. Decision pending.');
          return 'decision_pending';
        }
        return 'approaching_destination';

      case 'decision_pending':
        return 'decision_pending';

      case 'extra_route_active':
        return 'extra_route_active';

      default:
        return nextStatus;
    }
  }

  public shouldShowExtraPrompt(status: RideStatus): boolean {
    return status === 'decision_pending';
  }
}

export const tripLifecycleEngine = new TripLifecycleEngine();
