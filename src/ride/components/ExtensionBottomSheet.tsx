import React, { useRef, useEffect, useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { useTrackingStore } from '../store/trackingStore';
import { COLORS } from '../../constants';

/**
 * Props for the ExtensionBottomSheet component.
 */
interface ExtensionBottomSheetProps {
  /** Callback to extend the ride by a specific distance in kilometers. */
  onExtend: (km: number) => void | Promise<void>;
  /** Callback to finalize and end the ride. */
  onEnd: () => void;
}

/**
 * A bottom sheet that appears when the user reaches their initial destination.
 * Allows the user to choose to extend their ride by a certain distance or end the trip.
 */
export const ExtensionBottomSheet = ({ onExtend, onEnd }: ExtensionBottomSheetProps) => {
  const status = useTrackingStore((s) => s.status);
  const sheetRef = useRef<TrueSheet>(null);
  const [selectedKm, setSelectedKm] = useState(1);
  const [isExtending, setIsExtending] = useState(false);

  const isVisible = status === 'decision_pending';

  const handleExtend = async () => {
    setIsExtending(true);
    try {
      await onExtend(selectedKm);
    } finally {
      setIsExtending(false);
    }
  };

  useEffect(() => {
    if (isVisible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [isVisible]);

  return (
    <TrueSheet
      ref={sheetRef}
      detents={['auto']}
      backgroundColor={COLORS.surface}
      cornerRadius={24}
      grabber
      backgroundBlur="dark"
      dismissible={false}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Reached Destination</Text>
          <Text style={styles.subtitle}>Would you like to extend your ride?</Text>
        </View>

        <View style={styles.options}>
          {[1, 2, 5].map((km) => (
            <TouchableOpacity
              key={km}
              style={[styles.option, selectedKm === km && styles.activeOption]}
              onPress={() => setSelectedKm(km)}
            >
              <Text style={[styles.optionText, selectedKm === km && styles.activeOptionText]}>+{km} KM</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity 
            style={[styles.extendBtn, isExtending && { opacity: 0.8 }]} 
            onPress={handleExtend}
            disabled={isExtending}
          >
            {isExtending ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ActivityIndicator color="white" size="small" />
                <Text style={styles.extendText}>EXTENDING...</Text>
              </View>
            ) : (
              <Text style={styles.extendText}>EXTEND RIDE</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.endBtn} onPress={onEnd}>
            <Text style={styles.endText}>END RIDE</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TrueSheet>
  );
};

const styles = StyleSheet.create({
  container: { padding: 24, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 24 },
  title: { color: COLORS.text, fontSize: 20, fontWeight: '800' },
  subtitle: { color: COLORS.textSecondary, fontSize: 14, marginTop: 4 },
  options: { flexDirection: 'row', gap: 12, marginBottom: 24, justifyContent: 'center' },
  option: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12, backgroundColor: COLORS.surfaceElevated, borderWidth: 1, borderColor: COLORS.border },
  activeOption: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  optionText: { color: COLORS.text, fontWeight: '700' },
  activeOptionText: { color: COLORS.primary },
  actions: { gap: 12 },
  extendBtn: { height: 56, backgroundColor: COLORS.primary, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  extendText: { color: 'white', fontWeight: '800', fontSize: 16 },
  endBtn: { height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.danger + '40' },
  endText: { color: COLORS.danger, fontWeight: '800', fontSize: 16 },
});
