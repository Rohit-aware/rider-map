import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Captain } from '../../types';
import { COLORS } from '../../constants';
import { VehicleSvgIcon } from './VehicleSvgIcon';

interface CaptainCardProps {
  captain: Captain;
  onCall?: () => void;
  onMessage?: () => void;
}

export const CaptainCard: React.FC<CaptainCardProps> = ({
  captain,
  onCall,
  onMessage,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {captain.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>★ {captain.rating}</Text>
        </View>
      </View>

      <View style={styles.info}>
        <View style={styles.headerRow}>
          <Text style={styles.name}>{captain.name}</Text>
          <VehicleSvgIcon type={captain.vehicleType} width={24} height={24} />
        </View>
        <Text style={styles.vehicle}>{captain.vehicleModel}</Text>
        <View style={styles.plateContainer}>
          <Text style={styles.plate}>{captain.vehicleNumber}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={onMessage}>
          <Text style={styles.actionIcon}>💬</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.callBtn]}
          onPress={onCall}
        >
          <Text style={styles.actionIcon}>📞</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  avatarText: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: '700',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: -6,
    left: '50%',
    transform: [{ translateX: -18 }],
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  vehicleIcon: {
    width: 24,
    height: 24,
  },
  vehicle: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  plateContainer: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  plate: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  callBtn: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  actionIcon: {
    fontSize: 16,
  },
});
