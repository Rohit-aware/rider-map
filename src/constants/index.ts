import { MapStyleElement } from 'react-native-maps';
import { LatLng } from '../types';

export const DEFAULT_LOCATION: LatLng = {
  latitude: 18.5204,
  longitude: 73.8567,
};

export const DESTINATION: LatLng = {
  latitude: 18.5314,
  longitude: 73.8446,
};

export const MAP_DELTA = {
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export const GOOGLE_MAPS_API_KEY = 'AIzaSyAEioogRYMN0UMWc1L389xcHj4AtDcQ8fI';

export const GPS_UPDATE_INTERVAL_MS = 1000;
export const SIMULATION_SUB_STEPS = 20;
export const ANIMATION_DURATION_MS = 50; // Exactly match 1000/20 interval
export const SEGMENT_STEP_MS = 16;
export const SEARCH_DELAY_MS = 2000;


export const COLORS = {
  primary: '#007AFF',
  primaryDark: '#005BB7',
  accentGreen: '#34C759',
  accentOrange: '#FF3B30',
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  text: '#000000',
  textSecondary: '#3C3C43',
  textMuted: '#8E8E93',
  success: '#34C759',
  warning: '#FFCC00',
  danger: '#FF3B30',
  border: '#E5E5EA',
  white: '#FFFFFF',
  lightGray: '#F2F2F7',
  captainMarker: '#007AFF',
  userMarker: '#34C759',
  routeAhead: '#34C759',
  routeTravelled: '#C7C7CC',
  routeShadow: 'rgba(0,0,0,0.1)',
};

export const MAP_STYLE: MapStyleElement[] = [
  {
    elementType: 'geometry',
    stylers: [{ color: '#f5f5f5' }],
  },
  {
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }],
  },
  {
    elementType: 'labels.text.fill',
    stylers: [{ color: '#616161' }],
  },
  {
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#f5f5f5' }],
  },
  {
    featureType: 'administrative.land_parcel',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#bdbdbd' }],
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{ color: '#eeeeee' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#757575' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#e5e5e5' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#9e9e9e' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#757575' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#dadada' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#616161' }],
  },
  {
    featureType: 'road.local',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#9e9e9e' }],
  },
  {
    featureType: 'transit.line',
    elementType: 'geometry',
    stylers: [{ color: '#e5e5e5' }],
  },
  {
    featureType: 'transit.station',
    elementType: 'geometry',
    stylers: [{ color: '#eeeeee' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#c9c9c9' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#9e9e9e' }],
  },
];
