import { VehicleType } from '../types';
import AutoIcon from '../assets/svg/auto-svg';
import CarIcon from '../assets/svg/car-svg';
import ScootyIcon from '../assets/svg/scooty-svg';
import BlueTaxiIcon from '../assets/svg/blue-taxi-svg';
import YellowTaxiIcon from '../assets/svg/yellow-taxi-svg';

export const VehicleAssetRegistry = {
  /**
   * Returns the correct SVG component for a vehicle type.
   */
  getIcon: (type: VehicleType | string) => {
    switch (type) {
      case 'auto': return AutoIcon;
      case 'car': return CarIcon;
      case 'scooty': return ScootyIcon;
      case 'bluetaxi': return BlueTaxiIcon;
      case 'taxi':
      case 'yellowtaxi':
      default: return YellowTaxiIcon;
    }
  },

  /**
   * Returns the mathematical anchor point (pivot) for the marker.
   * Calibrated for top-down SVGs.
   */
  getAnchor: (type: VehicleType | string) => {
    switch (type) {
      case 'car':
      case 'taxi':
      case 'bluetaxi':
      case 'yellowtaxi':
        return { x: 0.5, y: 0.75 }; // Rear-axle pivot for realistic car steering
      case 'auto':
        return { x: 0.5, y: 0.65 };
      case 'scooty':
        return { x: 0.5, y: 0.5 }; // Center pivot for two-wheelers
      default:
        return { x: 0.5, y: 0.5 };
    }
  },
};

export const VEHICLE_IMAGES = {
  auto: require('../assets/images/auto.png'),
  car: require('../assets/images/car.png'),
  scooty: require('../assets/images/scooty.png'),
  bluetaxi: require('../assets/images/bluetaxi.png'),
  taxi: require('../assets/images/taxi.png'),
};

export function getVehicleImage(type: VehicleType) {
  return VEHICLE_IMAGES[type] || VEHICLE_IMAGES.taxi;
}
