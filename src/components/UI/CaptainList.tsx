import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Captain } from '../../types';
import { COLORS } from '../../constants';
import { useTrackingStore } from '../../ride/store/trackingStore';
import { RouteHeader } from './RouteHeader';
import { RideCard } from './RideCard';
import { PaymentRow } from './PaymentRow';

interface CaptainListProps {
  captains: Captain[];
  onSelect: (captain: Captain) => void;
  onBook: () => void | Promise<void>;
  onSearchDestination: () => void;
}

export const CaptainList: React.FC<CaptainListProps> = ({
  captains,
  onSelect,
  onBook,
  onSearchDestination,
}) => {
  const selectedCaptain = useTrackingStore((s) => s.captain);
  const selectedIndex = selectedCaptain
    ? captains.findIndex((c) => c.id === selectedCaptain.id)
    : 0;

  const [isBooking, setIsBooking] = useState(false);

  const handleRidePress = (index: number) => {
    onSelect(captains[index]);
  };

  const handleBook = async () => {
    if (!selectedCaptain && captains.length > 0) {
      onSelect(captains[0]);
    }
    setIsBooking(true);
    try {
      await onBook();
    } finally {
      // Intentionally not setting false if it unmounts or changes state immediately
      // but safe to set it in case of error
      setIsBooking(false);
    }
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
          disabled={isBooking}
        >
          {isBooking ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={styles.bookBtnText}>Booking...</Text>
            </View>
          ) : (
            <Text style={styles.bookBtnText}>Book this ride</Text>
          )}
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
  bottomSection: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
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

