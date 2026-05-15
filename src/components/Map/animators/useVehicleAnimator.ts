import { useEffect } from 'react';
import { useSharedValue, useDerivedValue, withTiming, Easing } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { getPathStateAt, PathGeometry } from '../../../utils/mapMatching';
import { getShortestAngleDelta, normalizeAngle } from '../../../utils/geo';

export interface VehicleAnimatedState {
  latitude: number;
  longitude: number;
  bearing: number;
}

/**
 * Premium Vehicle Animator with Angular Damping and Shortest-Path Interpolation.
 */
export function useVehicleAnimator(
  geometry: PathGeometry | null,
  targetDistance: number,
  durationMs: number = 1000
): { derivedState: SharedValue<VehicleAnimatedState> } {
  const progress = useSharedValue(0);
  const currentHeading = useSharedValue(0);
  const isFirstFrame = useSharedValue(true);

  useEffect(() => {
    if (targetDistance >= 0) {
      progress.value = withTiming(targetDistance, {
        duration: durationMs,
        easing: Easing.linear,
      });
    }
  }, [targetDistance, durationMs]);

  const derivedState = useDerivedValue<VehicleAnimatedState>(() => {
    'worklet';
    if (!geometry || geometry.points.length === 0) {
      return { latitude: 0, longitude: 0, bearing: 0 };
    }

    // 1. Extract raw state from spline
    const state = getPathStateAt(geometry, progress.value);
    const targetTangent = normalizeAngle(state.bearing);

    // 2. Shortest-Path Angular Interpolation & Damping
    if (isFirstFrame.value) {
      currentHeading.value = targetTangent;
      isFirstFrame.value = false;
    } else {
      // Angular Damping Logic:
      // We don't snap to the tangent immediately. We move towards it.
      const delta = getShortestAngleDelta(currentHeading.value, targetTangent);
      
      // Damping factor: 0.1 means 10% of the gap is closed per frame (~60fps)
      // This creates a smooth, cinematic "swing" during turns.
      const damping = 0.15; 
      currentHeading.value = normalizeAngle(currentHeading.value + delta * damping);
    }

    return {
      latitude: state.location.latitude,
      longitude: state.location.longitude,
      bearing: currentHeading.value,
    };
  });

  return { derivedState };
}
