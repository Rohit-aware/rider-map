export interface FareConfig {
  basePrice: number;
  perKm: number;
  perMin: number;
}

export const DEFAULT_FARE_CONFIG: FareConfig = {
  basePrice: 50,
  perKm: 15,
  perMin: 2,
};

/**
 * Single responsibility: Calculate fare based on distance and duration.
 */
export const calculateFare = (
  distanceKm: number,
  durationMin: number,
  config: FareConfig = DEFAULT_FARE_CONFIG,
  isExtension: boolean = false
): number => {
  const distanceFare = distanceKm * config.perKm;
  const timeFare = durationMin * config.perMin;
  const basePrice = isExtension ? 0 : config.basePrice; // Extensions don't re-charge base price

  return Math.round(basePrice + distanceFare + timeFare);
};
