export interface LatLng {
  latitude: number;
  longitude: number;
}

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
  | 'completed';

export type RouteSegmentType = 'original' | 'extension';

export interface RouteSegment {
  id: string;
  type: RouteSegmentType;
  coordinates: LatLng[];
  color: string;
  isCompleted: boolean;
}

export type VehicleType = 'car' | 'auto' | 'scooty' | 'bluetaxi' | 'taxi';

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
  activeSegmentIndex: number;
  travelledIndex: number;
  eta: number;
  distance: number;
  captain: Captain | null;
  nearbyCaptains: Captain[];
  rideId: string | null;
  
  baseFare: number;
  extraFare: number;
  totalFare: number;
  isExtraPromptVisible: boolean;
  isSimulationMode: boolean;
}

export interface TrackingActions {
  setUserLocation: (loc: LatLng) => void;
  setCaptainLocation: (loc: LatLng, bearing: number) => void;
  setStatus: (status: RideStatus) => void;
  setRoute: (coords: LatLng[]) => void;
  addSegment: (segment: RouteSegment) => void;
  clearSegments: () => void;
  setTravelledIndex: (index: number) => void;
  setEta: (eta: number) => void;
  setDistance: (distance: number) => void;
  setCaptain: (captain: Captain | null) => void;
  setNearbyCaptains: (captains: Captain[]) => void;
  setDestination: (dest: LatLng) => void;
  setRideId: (id: string | null) => void;
  updateFare: (base: number, extra: number) => void;
  setExtraPromptVisible: (visible: boolean) => void;
  setSimulationMode: (enabled: boolean) => void;
  reset: () => void;
}

