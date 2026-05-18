import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Captain } from '../../types';
import { COLORS } from '../../constants';
import { VehicleSvgIcon } from './VehicleSvgIcon';

const VEHICLE_DISPLAY_NAMES: Record<string, string> = {
  auto: 'Bajaj Auto',
  car: 'Mini AC',
  scooty: 'Bike',
  bluetaxi: 'Premium',
  taxi: 'Taxi AC',
};

export interface RideCardProps {
  captain: Captain;
  isSelected: boolean;
  isFirst: boolean;
  onPress: () => void;
}

export const RideCard: React.FC<RideCardProps> = ({
  captain,
  isSelected,
  isFirst,
  onPress,
}) => {
  const etaMinutes = Math.max(2, Math.ceil((captain.fare ?? 200) / 80));

  return (
    <TouchableOpacity
      style={[
        styles.rideCard,
        isSelected && styles.rideCardSelected,
        isFirst && styles.rideCardFirst,
      ]}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <VehicleSvgIcon type={captain.vehicleType} width={52} height={36} />
      <View style={styles.rideInfo}>
        <Text style={styles.rideType}>
          {VEHICLE_DISPLAY_NAMES[captain.vehicleType] || 'Taxi AC'}
        </Text>
        <View style={styles.rideMeta}>
          {isFirst && (
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingValue}>
                {captain.rating}
              </Text>
              <Text style={styles.ratingStar}>★</Text>
            </View>
          )}
          <Text style={styles.seatText}>
            👤 {captain.seats ?? 3} seats
          </Text>
        </View>
      </View>
      <View style={styles.rideRight}>
        <Text style={styles.arrivalText}>
          Arrives in{' '}
          <Text style={styles.arrivalBold}>{etaMinutes} mins</Text>
        </Text>
        <Text style={styles.fareText}>
          EGP{' '}
          <Text style={styles.fareBold}>
            {(captain.fare ?? 241.99).toFixed(2)}
          </Text>
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  rideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  rideCardSelected: {
    backgroundColor: COLORS.primary + '08',
  },
  rideCardFirst: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 4,
  },
  rideInfo: {
    flex: 1,
    marginLeft: 12,
    gap: 4,
  },
  rideType: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  rideMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#34C759' + '18',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  ratingValue: {
    color: '#34C759',
    fontSize: 12,
    fontWeight: '700',
  },
  ratingStar: {
    color: '#34C759',
    fontSize: 10,
  },
  seatText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  rideRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  arrivalText: {
    color: COLORS.primary,
    fontSize: 11,
  },
  arrivalBold: {
    fontWeight: '700',
  },
  fareText: {
    color: COLORS.text,
    fontSize: 13,
  },
  fareBold: {
    fontSize: 18,
    fontWeight: '800',
  },
});
