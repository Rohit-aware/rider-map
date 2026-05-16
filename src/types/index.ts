/** Represents a geographic coordinate. */
export interface LatLng {
  /** Latitude in degrees. */
  latitude: number;
  /** Longitude in degrees. */
  longitude: number;
}

/**
 * Defines the possible states of a ride lifecycle.
 */
export type RideStatus =
  | 'searching'
  | 'captains_nearby'
  | 'captain_selected'
  | 'captain_found'
  | 'captain_arriving'
  | 'captain_arrived'
  | 'otp_verification'
  | 'ride_started'
  | 'approaching_destination'
  | 'destination_reached'
  | 'decision_pending'
  | 'extra_route_active'
  | 'rating_pending'
  | 'completed';

export type RouteSegmentType = 'pickup' | 'original' | 'extension';

/**
 * Represents a single segment of a ride route.
 */
export interface RouteSegment {
  /** Unique identifier for the segment. */
  id: string;
  /** Type of the segment (original or extension). */
  type: RouteSegmentType;
  /** Array of coordinates defining the segment path. */
  coordinates: LatLng[];
  /** Color used to render the segment on the map. */
  color: string;
  /** The index of the last coordinate reached by the vehicle in this segment. */
  travelledIndex: number;
  /** Whether the segment has been fully completed. */
  completed: boolean;
  /** Visual state of the segment. If 'hidden', it should be transparent. */
  visualState?: 'visible' | 'hidden';
}

export type VehicleType = 'car' | 'auto' | 'scooty' | 'bluetaxi' | 'taxi';

/**
 * Represents a vehicle captain.
 */
export interface Captain {
  id: string;
  name: string;
  rating: number;
  vehicleNumber: string;
  vehicleModel: string;
  vehicleType: VehicleType;
  phone: string;
  avatar?: string;
  location?: LatLng;
  seats?: number;
  fare?: number;
}

export interface TrackingState {
  status: RideStatus;
  userLocation: LatLng | null;
  captainLocation: LatLng | null;
  captainBearing: number;
  destination: LatLng | null;
  routeCoordinates: LatLng[];
  segments: RouteSegment[];
  activeSegmentId: string | null;
  eta: number;
  distance: number;
  captain: Captain | null;
  nearbyCaptains: Captain[];
  rideId: string | null;
  
  baseFare: number;
  extraFare: number;
  totalFare: number;
  isSimulationMode: boolean;
  selectedDestination: { latitude: number; longitude: number; name: string; address: string } | null;
}

export interface TrackingActions {
  setUserLocation: (loc: LatLng) => void;
  setCaptainLocation: (loc: LatLng, bearing: number) => void;
  setStatus: (status: RideStatus) => void;
  setRoute: (coords: LatLng[]) => void;
  addSegment: (segment: RouteSegment) => void;
  updateSegment: (id: string, updates: Partial<RouteSegment>) => void;
  hideSegments: () => void;
  clearSegments: () => void;
  setEta: (eta: number) => void;
  setDistance: (distance: number) => void;
  setCaptain: (captain: Captain | null) => void;
  setNearbyCaptains: (captains: Captain[]) => void;
  setDestination: (dest: LatLng) => void;
  setRideId: (id: string | null) => void;
  updateFare: (base: number, extra: number) => void;
  setSimulationMode: (enabled: boolean) => void;
  setSelectedDestination: (dest: { latitude: number; longitude: number; name: string; address: string } | null) => void;
  clearSelectedDestination: () => void;
  reset: () => void;
}
