import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { useTrackingStore } from '../../store/trackingStore';
import { COLORS } from '../../constants';

interface ExtensionBottomSheetProps {
  onExtend: (km: number) => void;
  onEnd: () => void;
}

export const ExtensionBottomSheet = ({ onExtend, onEnd }: ExtensionBottomSheetProps) => {
  const status = useTrackingStore((s) => s.status);
  const isExtraPromptVisible = useTrackingStore((s) => s.isExtraPromptVisible);
  const sheetRef = React.useRef<TrueSheet>(null);
  const [selectedKm, setSelectedKm] = React.useState(1);
  const [isCustomMode, setIsCustomMode] = React.useState(false);

  const isVisible = status === 'decision_pending' || isExtraPromptVisible;
  const isFirstMount = React.useRef(true);

  React.useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        sheetRef.current?.present();
      }, 200);
      return () => clearTimeout(timer);
    } else if (!isFirstMount.current) {
      sheetRef.current?.dismiss();
    }
    isFirstMount.current = false;
  }, [isVisible]);

  const handleQuickSelect = (km: number) => {
    setSelectedKm(km);
    setIsCustomMode(false);
  };

  const handleCustomPress = () => {
    if (!isCustomMode) {
      setIsCustomMode(true);
      setSelectedKm(5); // Default start for custom
    } else {
      setSelectedKm(prev => prev + 1);
    }
  };

  return (
    <TrueSheet
      ref={sheetRef}
      detents={['auto']}
      backgroundColor={COLORS.surface}
      cornerRadius={24}
      grabber
      grabberOptions={{ color: COLORS.border }}
      backgroundBlur="dark"
      dismissible={false}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Reached Destination</Text>
          <Text style={styles.subtitle}>Do you want to continue further?</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.optionsContainer}
        >
          {[1, 2, 3].map((km) => (
            <TouchableOpacity
              key={km}
              style={[
                styles.optionBtn,
                selectedKm === km && !isCustomMode && styles.activeOptionBtn
              ]}
              onPress={() => handleQuickSelect(km)}
            >
              <Text style={[
                styles.optionText,
                selectedKm === km && !isCustomMode && styles.activeOptionText
              ]}>+{km} KM</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[
              styles.optionBtn, 
              styles.customBtn,
              isCustomMode && styles.activeCustomBtn
            ]}
            onPress={handleCustomPress}
          >
            <Text style={[
              styles.optionText,
              isCustomMode && styles.activeOptionText
            ]}>
              {isCustomMode ? `+${selectedKm} KM (CUSTOM)` : 'CUSTOM DISTANCE'}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.extendBtn]}
            onPress={() => onExtend(selectedKm)}
          >
            <Text style={styles.extendBtnText}>EXTEND RIDE (+{selectedKm} KM)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.endBtn]}
            onPress={onEnd}
          >
            <Text style={styles.endBtnText}>END RIDE</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TrueSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 15,
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 24,
    paddingHorizontal: 24,
  },
  optionBtn: {
    backgroundColor: COLORS.surfaceElevated,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    minWidth: 80,
    alignItems: 'center',
  },
  activeOptionBtn: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  activeOptionText: {
    color: COLORS.primary,
  },
  customBtn: {
    borderColor: COLORS.accentOrange + '80',
  },
  activeCustomBtn: {
    borderColor: COLORS.accentOrange,
    backgroundColor: COLORS.accentOrange + '10',
  },
  optionText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  actions: {
    gap: 12,
    paddingHorizontal: 24,
  },
  actionBtn: {
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  extendBtn: {
    backgroundColor: COLORS.primary,
  },
  extendBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  endBtn: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.danger + '40',
  },
  endBtnText: {
    color: COLORS.danger,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
