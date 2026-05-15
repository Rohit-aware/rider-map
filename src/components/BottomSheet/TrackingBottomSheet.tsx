import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Platform } from 'react-native';
import { TrueSheet, type SheetDetent } from '@lodev09/react-native-true-sheet';
import { useTrackingStore } from '../../store/trackingStore';
import { SearchingAnimation } from '../UI/SearchingAnimation';
import { CaptainCard } from '../UI/CaptainCard';
import { CaptainList } from '../UI/CaptainList';
import { EtaBanner } from '../UI/EtaBanner';
import { COLORS } from '../../constants';
import { Captain } from '../../types';
import { DebugFeatureGate } from '../Debug/SimulationDevTools';

export interface TrackingBottomSheetRef {
  present: () => void;
  dismiss: () => void;
}

interface TrackingBottomSheetProps {
  onSelect: (captain: Captain) => void;
  onConfirm: () => void;
  onCancel: () => void;
  onDismiss?: () => void;
}

export const TrackingBottomSheet = React.forwardRef<TrackingBottomSheetRef, TrackingBottomSheetProps>(({
  onSelect,
  onConfirm,
  onCancel,
  onDismiss
}, ref) => {
  const status = useTrackingStore((s) => s.status);
  const captain = useTrackingStore((s) => s.captain);
  const nearbyCaptains = useTrackingStore((s) => s.nearbyCaptains);
  const eta = useTrackingStore((s) => s.eta);
  const distance = useTrackingStore((s) => s.distance);
  const rideId = useTrackingStore((s) => s.rideId);
  const sheetRef = useRef<TrueSheet>(null);

  React.useImperativeHandle(ref, () => ({
    present: () => sheetRef.current?.present(),
    dismiss: () => sheetRef.current?.dismiss(),
  }));

  const isSearching = status === 'searching';
  const hasNearby = status === 'captains_nearby' || status === 'captain_selected';
  const isVerifying = status === 'otp_verification';

  const getDetents = (): SheetDetent[] => {
    if (hasNearby) return [0.75];
    if (isSearching || isVerifying) return ['auto'];
    return ['auto', 0.6];
  };

  const detents: SheetDetent[] = getDetents();

  const isFirstMount = useRef(true);

  useEffect(() => {
    const shouldShow = status !== 'decision_pending' && status !== 'completed';

    if (shouldShow) {
      sheetRef.current?.present();
    } else if (!isFirstMount.current) {
      sheetRef.current?.dismiss();
    }

    isFirstMount.current = false;
  }, [status]);

  const bookingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (bookingTimeoutRef.current) {
        clearTimeout(bookingTimeoutRef.current);
      }
    };
  }, []);

  const handleBook = () => {
    const state = useTrackingStore.getState();
    const currentCaptain = state.captain;

    if (!currentCaptain && nearbyCaptains.length > 0) {
      onSelect(nearbyCaptains[0]);
      if (bookingTimeoutRef.current) clearTimeout(bookingTimeoutRef.current);
      bookingTimeoutRef.current = setTimeout(() => {
        onConfirm();
        bookingTimeoutRef.current = null;
      }, 100);
    } else {
      onConfirm();
    }
  };

  const renderContent = () => {
    if (isSearching) {
      return <SearchingAnimation />;
    }

    if (hasNearby) {
      return (
        <CaptainList
          captains={nearbyCaptains}
          onSelect={onSelect}
          onBook={handleBook}
        />
      );
    }

    if (isVerifying) {
      return (
        <View style={styles.otpContainer}>
          <Text style={styles.otpLabel}>Verifying OTP with Driver...</Text>
          <Text style={styles.otpValue}>4921</Text>
          <Text style={styles.otpSubtext}>The ride will start in a few seconds</Text>
        </View>
      );
    }

    return (
      <View>
        <EtaBanner eta={eta} distance={distance} status={status} />
        <View style={styles.separator} />
        {captain && <CaptainCard captain={captain} />}
        <View style={styles.separator} />
        <View style={styles.footer}>
          <View>
            <Text style={styles.rideIdLabel}>Ride ID</Text>
            <Text style={styles.rideIdValue}>{rideId ?? '—'}</Text>
          </View>

          <View style={styles.actions}>
            {status !== 'ride_started' && status !== 'completed' && status !== 'extra_route_active' && status !== 'destination_reached' && (
              <TouchableOpacity
                style={styles.cancelBtn}
                activeOpacity={0.7}
                onPress={onCancel}
              >
                <Text style={styles.cancelBtnText}>CANCEL RIDE</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <DebugFeatureGate>
          <View style={styles.debugSection}>
            <View style={styles.debugRow}>
              <TouchableOpacity
                style={styles.debugBtn}
                onPress={() => useTrackingStore.setState({ isExtraPromptVisible: true })}
              >
                <Text style={styles.debugBtnText}>FORCE PROMPT</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.debugBtn, { backgroundColor: COLORS.accentOrange }]}
                onPress={() => useTrackingStore.setState({ status: 'approaching_destination' })}
              >
                <Text style={styles.debugBtnText}>NEAR DEST</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.debugBtn, { backgroundColor: COLORS.success }]}
                onPress={() => useTrackingStore.setState({ status: 'decision_pending' })}
              >
                <Text style={styles.debugBtnText}>REACHED</Text>
              </TouchableOpacity>
            </View>
          </View>
        </DebugFeatureGate>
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
      grabberOptions={{ color: COLORS.border, adaptive: true }}
      backgroundBlur="dark"
      dimmed={false}
      dismissible={true}
      onDidDismiss={onDismiss}
    >
      <View style={styles.content}>
        {renderContent()}
      </View>
    </TrueSheet>
  );
});


const styles = StyleSheet.create({
  content: {
    paddingTop: 30,
    paddingBottom: 24,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 20,
    marginVertical: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  rideIdLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  rideIdValue: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
  },
  otpContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
    gap: 12,
  },
  otpLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  otpValue: {
    color: COLORS.primary,
    fontSize: 56,
    fontWeight: '900',
    letterSpacing: 12,
    marginVertical: 12,
  },
  otpSubtext: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cancelBtn: {
    backgroundColor: COLORS.surfaceElevated,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.danger + '40',
  },
  cancelBtnText: {
    color: COLORS.danger,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  debugSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 20,
  },
  debugTitle: {
    color: COLORS.warning,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 8,
  },
  debugRow: {
    flexDirection: 'row',
    gap: 8,
  },
  debugBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    flex: 1,
    alignItems: 'center',
  },
  debugBtnText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '800',
  },
});
