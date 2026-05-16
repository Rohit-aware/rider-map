import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants';
import { formatEta, formatDistance } from '../../utils/geo';
import { RideStatus } from '../../types';

interface EtaBannerProps {
  eta: number;
  distance: number;
  status: RideStatus;
}

const STATUS_LABELS: Record<RideStatus, string> = {
  searching: 'Finding captain',
  captains_nearby: 'Captains nearby',
  captain_selected: 'Ready to book',
  captain_found: 'Captain found!',
  captain_arriving: 'Captain arriving',
  captain_arrived: 'Captain arrived',
  otp_verification: 'Verify OTP: 4921',
  ride_started: 'On the way',
  approaching_destination: 'Almost there',
  destination_reached: 'Destination reached',
  decision_pending: 'Trip paused',
  extra_route_active: 'Extended ride',
  rating_pending: 'Trip ended',
  completed: 'Arrived',
};

const STATUS_COLORS: Record<RideStatus, string> = {
  searching: COLORS.textSecondary,
  captains_nearby: COLORS.primary,
  captain_selected: COLORS.primary,
  captain_found: COLORS.success,
  captain_arriving: COLORS.primary,
  captain_arrived: COLORS.success,
  otp_verification: COLORS.warning,
  ride_started: COLORS.warning,
  approaching_destination: COLORS.warning,
  destination_reached: COLORS.success,
  decision_pending: COLORS.warning,
  extra_route_active: COLORS.accentOrange,
  rating_pending: COLORS.success,
  completed: COLORS.success,
};

export const EtaBanner: React.FC<EtaBannerProps> = ({ eta, distance, status }) => {
  return (
    <View style={styles.container}>
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[status] }]} />
        <Text style={[styles.statusText, { color: STATUS_COLORS[status] }]}>
          {STATUS_LABELS[status]}
        </Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formatEta(eta)}</Text>
          <Text style={styles.statLabel}>ETA</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formatDistance(distance)}</Text>
          <Text style={styles.statLabel}>Distance</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  stats: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'center',
  },
  stat: {
    gap: 2,
  },
  statValue: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
});
