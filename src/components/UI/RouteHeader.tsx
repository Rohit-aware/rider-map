import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTrackingStore } from '../../ride/store/trackingStore';
import { COLORS } from '../../constants';

interface RouteHeaderProps {
  onSearchDestination: () => void;
}

export const RouteHeader: React.FC<RouteHeaderProps> = ({ onSearchDestination }) => {
  const selectedDestination = useTrackingStore((s) => s.selectedDestination);

  return (
    <View style={styles.routeCard}>
      <View style={styles.routeContent}>
        <View style={styles.routeIndicator}>
          <View style={styles.pickupDot} />
          <View style={styles.routeDottedLine} />
          <View style={styles.destDot} />
        </View>
        <View style={styles.routeLabels}>
          <View style={styles.routeRow}>
            <Text style={styles.routeLabelMuted}>From</Text>
            <Text style={styles.routeAddress}>Current Location</Text>
          </View>
          <View style={styles.routeDivider} />
          <TouchableOpacity 
            style={styles.routeRow}
            activeOpacity={0.6}
            onPress={onSearchDestination}
          >
            <Text style={styles.routeLabelMuted}>To</Text>
            <Text style={styles.routeAddress} numberOfLines={1}>
              {selectedDestination?.name || 'Destination'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  routeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  routeContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  routeIndicator: {
    width: 20,
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 4,
  },
  pickupDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.textMuted,
  },
  routeDottedLine: {
    flex: 1,
    width: 1.5,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: COLORS.textMuted,
    marginVertical: 2,
  },
  destDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  routeLabels: {
    flex: 1,
    marginLeft: 8,
  },
  routeRow: {
    gap: 1,
  },
  routeLabelMuted: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  routeAddress: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  routeDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
  },
});
