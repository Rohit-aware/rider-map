export interface FareConfig {
  baseRate: number;
  perKmRate: number;
  perMinRate: number;
  extraKmPremium: number; // Multiplier for extra distance
}

export const DEFAULT_FARE_CONFIG: FareConfig = {
  baseRate: 40,
  perKmRate: 12,
  perMinRate: 1,
  extraKmPremium: 1.5,
};

/**
 * Calculates fare based on distance and time.
 */
export function calculateFare(
  distanceKm: number,
  durationMins: number,
  config: FareConfig = DEFAULT_FARE_CONFIG,
  isExtra: boolean = false,
  includeBaseRate: boolean = true
): number {
  const kmRate = isExtra ? config.perKmRate * config.extraKmPremium : config.perKmRate;
  const base = includeBaseRate ? config.baseRate : 0;
  const fare = base + (distanceKm * kmRate) + (durationMins * config.perMinRate);
  return Math.round(fare);
}

/**
 * Simulates a live fare increment.
 */
export function getLiveFareUpdate(
  currentTotal: number,
  increment: number,
  noise: number = 0.5
): number {
  // Add slight noise to make it feel "live"
  const actualIncrement = increment + (Math.random() - 0.5) * noise;
  return currentTotal + actualIncrement;
}
