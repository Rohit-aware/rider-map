import { create } from 'zustand';
import { TrackingState, TrackingActions, LatLng, RideStatus, Captain, RouteSegment } from '../types';

type TrackingStore = TrackingState & TrackingActions;

const initialState: TrackingState = {
  status: 'searching',
  userLocation: null,
  captainLocation: null,
  captainBearing: 0,
  destination: null,
  routeCoordinates: [],
  segments: [],
  activeSegmentIndex: 0,
  travelledIndex: 0,
  eta: 0,
  distance: 0,
  captain: null,
  nearbyCaptains: [],
  rideId: null,
  baseFare: 0,
  extraFare: 0,
  totalFare: 0,
  isExtraPromptVisible: false,
  isSimulationMode: false,
};

export const useTrackingStore = create<TrackingStore>((set) => ({
  ...initialState,
  setUserLocation: (loc: LatLng) => set({ userLocation: loc }),
  setCaptainLocation: (loc: LatLng, bearing: number) =>
    set({ captainLocation: loc, captainBearing: bearing }),
  setStatus: (status: RideStatus) => set({ status }),
  setRoute: (coords: LatLng[]) => set({ routeCoordinates: coords }),
  addSegment: (segment: RouteSegment) =>
    set((state) => ({ segments: [...state.segments, segment] })),
  clearSegments: () => set({ segments: [], activeSegmentIndex: 0 }),
  setTravelledIndex: (index: number) => set({ travelledIndex: index }),
  setEta: (eta: number) => set({ eta }),
  setDistance: (distance: number) => set({ distance }),
  setCaptain: (captain: Captain | null) => set({ captain }),
  setNearbyCaptains: (captains: Captain[]) => set({ nearbyCaptains: captains }),
  setDestination: (dest: LatLng) => set({ destination: dest }),
  setRideId: (id: string | null) => set({ rideId: id }),
  updateFare: (base: number, extra: number) =>
    set({
      baseFare: base,
      extraFare: extra,
      totalFare: base + extra,
    }),
  setExtraPromptVisible: (visible: boolean) => set({ isExtraPromptVisible: visible }),
  setSimulationMode: (enabled: boolean) => set({ isSimulationMode: enabled }),
  reset: () => set(initialState),
}));

