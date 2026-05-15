import { useRef, useCallback } from 'react';
import { Animated, Easing } from 'react-native';
import { LatLng } from '../types';
import { lerpBearing } from '../utils/geo';

export interface AnimatedMarkerValues {
  latitude: Animated.Value;
  longitude: Animated.Value;
  bearing: Animated.Value;
}

export interface UseAnimatedMarkerReturn {
  animatedValues: AnimatedMarkerValues;
  animateTo: (to: LatLng, bearing: number, duration?: number) => void;
}

export function useAnimatedMarker(initial: LatLng): UseAnimatedMarkerReturn {
  const latAnim = useRef(new Animated.Value(initial.latitude)).current;
  const lngAnim = useRef(new Animated.Value(initial.longitude)).current;
  const bearingAnim = useRef(new Animated.Value(0)).current;

  const currentBearing = useRef(0);
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const animateTo = useCallback(
    (to: LatLng, bearing: number, duration: number = 2200) => {
      if (animRef.current) {
        animRef.current.stop();
      }

      const targetBearing = lerpBearing(currentBearing.current, bearing, 1);

      animRef.current = Animated.parallel([
        Animated.timing(latAnim, {
          toValue: to.latitude,
          duration,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.timing(lngAnim, {
          toValue: to.longitude,
          duration,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.timing(bearingAnim, {
          toValue: targetBearing,
          duration: duration * 0.8,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
      ]);

      animRef.current.start(({ finished }) => {
        if (finished) {
          currentBearing.current = targetBearing;
          animRef.current = null;
        }
      });
    },
    [latAnim, lngAnim, bearingAnim],
  );

  return {
    animatedValues: { latitude: latAnim, longitude: lngAnim, bearing: bearingAnim },
    animateTo,
  };
}
