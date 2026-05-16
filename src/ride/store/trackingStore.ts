import { create } from 'zustand';
import { TrackingState, TrackingActions, LatLng, RideStatus, Captain, RouteSegment } from '../../types';

type TrackingStore = TrackingState & TrackingActions;

const initialState: TrackingState = {
  status: 'searching',
  userLocation: null,
  captainLocation: null,
  captainBearing: 0,
  destination: null,
  selectedDestination: null,
  routeCoordinates: [],
  segments: [],
  activeSegmentId: null,
  eta: 0,
  distance: 0,
  captain: null,
  nearbyCaptains: [],
  rideId: null,
  baseFare: 0,
  extraFare: 0,
  totalFare: 0,
  isSimulationMode: false,
};

/**
 * Central store for tracking the state and actions of an active ride.
 * Uses Zustand for efficient state management and reactivity.
 */
export const useTrackingStore = create<TrackingStore>((set) => ({
  ...initialState,
  setUserLocation: (loc: LatLng) => set({ userLocation: loc }),
  setCaptainLocation: (loc: LatLng, bearing: number) =>
    set({ captainLocation: loc, captainBearing: bearing }),
  setStatus: (status: RideStatus) => set({ status }),
  setRoute: (coords: LatLng[]) => set({ routeCoordinates: coords }),
  addSegment: (segment: RouteSegment) =>
    set((state) => ({ 
      segments: [...state.segments, segment],
      activeSegmentId: segment.id
    })),
  updateSegment: (id: string, updates: Partial<RouteSegment>) =>
    set((state) => ({
      segments: state.segments.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    })),
  hideSegments: () =>
    set((state) => ({
      segments: state.segments.map((s) => ({
        ...s,
        visualState: 'hidden',
        color: '#FFFFFF', // Whiteout for native bridge sync
      })),
    })),
  clearSegments: () => set({ segments: [], activeSegmentId: null }),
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
  setSimulationMode: (enabled: boolean) => set({ isSimulationMode: enabled }),
  setSelectedDestination: (selectedDestination: TrackingState['selectedDestination']) => set({ selectedDestination }),
  clearSelectedDestination: () => set({ selectedDestination: null }),
  reset: () => set(initialState),
}));
