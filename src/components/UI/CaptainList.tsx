import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Captain } from '../../types';
import { COLORS } from '../../constants';
import { useTrackingStore } from '../../ride/store/trackingStore';
import { VehicleSvgIcon } from './VehicleSvgIcon';

const VEHICLE_DISPLAY_NAMES: Record<string, string> = {
  auto: 'Bajaj Auto',
  car: 'Mini AC',
  scooty: 'Bike',
  bluetaxi: 'Premium',
  taxi: 'Taxi AC',
};


interface CaptainListProps {
  captains: Captain[];
  onSelect: (captain: Captain) => void;
  onBook: () => void;
  onSearchDestination: () => void;
}

const RouteHeader: React.FC<{ onSearchDestination: () => void }> = ({ onSearchDestination }) => {
  const selectedDestination = useTrackingStore((s) => s.selectedDestination);

  return (
    <TouchableOpacity 
      style={styles.routeCard} 
      activeOpacity={0.8}
      onPress={onSearchDestination}
    >
      <View style={styles.routeContent}>
        <View style={styles.routeIndicator}>
          <View style={styles.pickupDot} />
          <View style={styles.routeDottedLine} />
          <View style={styles.destDot} />
        </View>
        <View style={styles.routeLabels}>
          <View style={styles.routeRow}>
            <Text style={styles.routeLabelMuted}>From</Text>
            <Text style={styles.routeAddress}>Pickup Location</Text>
          </View>
          <View style={styles.routeDivider} />
          <View style={styles.routeRow}>
            <Text style={styles.routeLabelMuted}>To</Text>
            <Text style={styles.routeAddress} numberOfLines={1}>
              {selectedDestination?.name || 'Destination'}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.swapBtn}>
        <Text style={styles.swapIcon}>⇅</Text>
      </View>
    </TouchableOpacity>
  );
};

interface RideCardProps {
  captain: Captain;
  isSelected: boolean;
  isFirst: boolean;
  onPress: () => void;
}

const RideCard: React.FC<RideCardProps> = ({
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

const PaymentRow: React.FC = () => (
  <View style={styles.paymentRow}>
    <Text style={styles.paymentLabel}>Payment via</Text>
    <TouchableOpacity style={styles.paymentMethod} activeOpacity={0.6}>
      <Text style={styles.paymentIcon}>💵</Text>
      <Text style={styles.paymentText}>Cash</Text>
      <Text style={styles.paymentArrow}>▾</Text>
    </TouchableOpacity>
  </View>
);

export const CaptainList: React.FC<CaptainListProps> = ({
  captains,
  onSelect,
  onBook,
  onSearchDestination,
}) => {
  const selectedCaptain = useTrackingStore((s) => s.captain);
  const selectedIndex = selectedCaptain
    ? captains.findIndex(c => c.id === selectedCaptain.id)
    : 0;

  const handleRidePress = (index: number) => {
    onSelect(captains[index]);
  };

  const handleBook = () => {
    if (!selectedCaptain && captains.length > 0) {
      onSelect(captains[0]);
    }
    onBook();
  };


  return (
    <View style={styles.container}>
      <RouteHeader onSearchDestination={onSearchDestination} />
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Near by rides</Text>
        <TouchableOpacity style={styles.scheduleBtn} activeOpacity={0.6}>
          <Text style={styles.scheduleText}>Schedule the ride?</Text>
          <Text style={styles.scheduleIcon}>📅</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.rideListScroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {captains.map((cap, index) => (
          <RideCard
            key={cap.id}
            captain={cap}
            isSelected={selectedIndex === index}
            isFirst={index === 0}
            onPress={() => handleRidePress(index)}
          />
        ))}
      </ScrollView>

      <View style={styles.bottomSection}>
        <PaymentRow />
        <TouchableOpacity
          style={styles.bookBtn}
          activeOpacity={0.85}
          onPress={handleBook}
        >
          <Text style={styles.bookBtnText}>Book this ride</Text>
        </TouchableOpacity>
      </View>
      <View style={{ height: 20 }} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 4,
  },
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
  swapBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary + '10',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapIcon: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },
  scheduleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scheduleText: {
    color: '#34C759',
    fontSize: 13,
    fontWeight: '600',
  },
  scheduleIcon: {
    fontSize: 14,
  },
  rideListScroll: {
    maxHeight: 280,
    paddingHorizontal: 20,
  },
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
  rideImage: {
    width: 52,
    height: 36,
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
  bottomSection: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  paymentLabel: {
    color: COLORS.text,
    fontSize: 15,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  paymentIcon: {
    fontSize: 16,
  },
  paymentText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  paymentArrow: {
    color: COLORS.primary,
    fontSize: 14,
    marginLeft: 2,
  },
  bookBtn: {
    backgroundColor: COLORS.primary,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
