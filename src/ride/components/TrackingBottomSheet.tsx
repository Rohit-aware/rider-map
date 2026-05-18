import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Platform } from 'react-native';
import { TrueSheet, type SheetDetent } from '@lodev09/react-native-true-sheet';
import { useTrackingStore } from '../store/trackingStore';
import { SearchingAnimation } from '../../components/UI/SearchingAnimation';
import { CaptainCard } from '../../components/UI/CaptainCard';
import { CaptainList } from '../../components/UI/CaptainList';
import { EtaBanner } from '../../components/UI/EtaBanner';
import { COLORS } from '../../constants';
import { Captain } from '../../types';


export interface TrackingBottomSheetRef {
  present: () => void;
  dismiss: () => void;
}

/**
 * Props for the TrackingBottomSheet component.
 */
interface TrackingBottomSheetProps {
  /** Callback when a captain is selected from the list. */
  onSelect: (captain: Captain) => void;
  /** Callback to confirm the booking of a selected captain. */
  onConfirm: () => void;
  /** Callback to cancel the current search or ride. */
  onCancel: () => void;
  /** Callback to initiate destination search. */
  onSearchDestination: () => void;
}

/**
 * A bottom sheet component that provides real-time information about the ride status.
 * It dynamically renders different views based on the current tracking status:
 * - Searching animation when looking for captains.
 * - List of nearby captains for selection.
 * - OTP verification view.
 * - Active ride details (ETA, distance, captain card).
 */
export const TrackingBottomSheet = React.forwardRef<TrackingBottomSheetRef, TrackingBottomSheetProps>(({
  onSelect,
  onConfirm,
  onCancel,
  onSearchDestination,
}, ref) => {
  const status = useTrackingStore((s) => s.status);
  const captain = useTrackingStore((s) => s.captain);
  const nearbyCaptains = useTrackingStore((s) => s.nearbyCaptains);
  const eta = useTrackingStore((s) => s.eta);
  const distance = useTrackingStore((s) => s.distance);
  const rideId = useTrackingStore((s) => s.rideId);
  const sheetRef = useRef<TrueSheet>(null);

  const isSearching = status === 'searching';
  const hasNearby = status === 'captains_nearby' || status === 'captain_selected';
  const isVerifying = status === 'otp_verification';

  const isVisible = status !== 'decision_pending' && status !== 'rating_pending' && status !== 'completed';

  React.useImperativeHandle(ref, () => ({
    present: () => sheetRef.current?.present(),
    dismiss: () => sheetRef.current?.dismiss(),
  }));

  useEffect(() => {
    if (isVisible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [isVisible]);

  const detents: SheetDetent[] = hasNearby ? [0.75] : ['auto'];

  const renderContent = () => {
    if (isSearching) return <SearchingAnimation />;

    if (hasNearby) {
      return (
        <CaptainList
          captains={nearbyCaptains}
          onSelect={onSelect}
          onBook={onConfirm}
          onSearchDestination={onSearchDestination}
        />
      );
    }

    if (isVerifying) {
      return (
        <View style={styles.otpContainer}>
          <Text style={styles.otpLabel}>Verifying OTP...</Text>
          <Text style={styles.otpValue}>4921</Text>
        </View>
      );
    }

    return (
      <View>
        <EtaBanner eta={eta} distance={distance} status={status} />
        <View style={styles.separator} />
        {captain && <CaptainCard captain={captain} />}
        <View style={styles.footer}>
          <Text style={styles.rideIdValue}>ID: {rideId ?? '—'}</Text>
          <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
            <Text style={styles.cancelBtnText}>CANCEL</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <TrueSheet
      ref={sheetRef}
      detents={detents}
      backgroundColor={COLORS.surface}
      cornerRadius={24}
      grabber
      backgroundBlur="dark"
      dismissible={true}
    >
      <View style={styles.content}>{renderContent()}</View>
    </TrueSheet>
  );
});

const styles = StyleSheet.create({
  content: { paddingVertical: 24 },
  otpContainer: { alignItems: 'center', padding: 32 },
  otpLabel: { color: COLORS.textSecondary, fontSize: 14, letterSpacing: 2 },
  otpValue: { color: COLORS.primary, fontSize: 48, fontWeight: '900', marginVertical: 12 },
  separator: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 20, marginVertical: 12 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  rideIdValue: { color: COLORS.textMuted, fontSize: 12, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  cancelBtn: { padding: 8 },
  cancelBtnText: { color: COLORS.danger, fontWeight: '800', fontSize: 12 },
});
