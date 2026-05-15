import React from 'react';
import { SvgProps } from 'react-native-svg';
import { VehicleType } from '../../types';
import { VehicleAssetRegistry } from '../../utils/assets';

export interface VehicleSvgIconProps extends SvgProps {
  type: VehicleType;
}

export const VehicleSvgIcon: React.FC<VehicleSvgIconProps> = ({ type, ...props }) => {
  const Icon = VehicleAssetRegistry.getIcon(type);
  return <Icon {...props} />;
};
