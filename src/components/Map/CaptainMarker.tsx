import React from 'react';
import { SharedValue } from 'react-native-reanimated';
import { useTrackingStore } from '../../ride/store/trackingStore';
import { VehicleMarkerRenderer } from './markers';
import { VehicleAnimatedState } from './animators';

interface CaptainMarkerProps {
  derivedState: SharedValue<VehicleAnimatedState>;
}

export const CaptainMarker: React.FC<CaptainMarkerProps> = ({ derivedState }) => {
  const captain = useTrackingStore((s) => s.captain);
  const captainLocation = useTrackingStore((s) => s.captainLocation);

  if (!captainLocation || !derivedState) return null;

  return (
    <VehicleMarkerRenderer
      derivedState={derivedState}
      vehicleType={captain?.vehicleType || 'taxi'}
    />
  );
};
