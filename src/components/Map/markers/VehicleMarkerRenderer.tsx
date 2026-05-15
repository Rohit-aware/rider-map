import React, { useMemo } from 'react';
import { Marker, MapMarkerProps } from 'react-native-maps';
import Animated, { SharedValue, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import { VehicleAssetRegistry } from '../../../utils/assets';
import { VehicleAnimatedState } from '../animators';
import { View } from 'react-native';

interface VehicleMarkerRendererProps {
  vehicleType: string;
  derivedState: SharedValue<VehicleAnimatedState>;
}

const AnimatedMarker = Animated.createAnimatedComponent(Marker);

/**
 * Premium Vehicle Renderer.
 * Uses Animated.View for rotation to avoid native Marker rotation jitter.
 */
export const VehicleMarkerRenderer: React.FC<VehicleMarkerRendererProps> = ({
  vehicleType,
  derivedState,
}) => {
  const IconComponent = useMemo(() => VehicleAssetRegistry.getIcon(vehicleType), [vehicleType]);
  const anchor = useMemo(() => VehicleAssetRegistry.getAnchor(vehicleType), [vehicleType]);

  // Marker Position - Only updates when coordinates change
  const animatedMarkerProps = useAnimatedProps<MapMarkerProps>(() => {
    return {
      coordinate: {
        latitude: derivedState.value.latitude,
        longitude: derivedState.value.longitude,
      },
    };
  }, [derivedState]);

  // Smooth Rotation - Handled in the View transform for maximum stability
  const animatedIconStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { rotate: `${derivedState.value.bearing}deg` },
      ],
    };
  }, [derivedState]);

  return (
    <AnimatedMarker
      animatedProps={animatedMarkerProps}
      coordinate={{ latitude: 0, longitude: 0 }}
      anchor={anchor}
      flat={true}
      zIndex={100}
      tracksViewChanges={false}
    >
      <Animated.View style={animatedIconStyle}>
        <IconComponent width={48} height={48} />
      </Animated.View>
    </AnimatedMarker>
  );
};
