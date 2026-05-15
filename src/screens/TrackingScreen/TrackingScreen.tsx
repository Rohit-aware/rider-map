import React, { useRef, useCallback, useState } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Text,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { TrackingMap } from '../../components/Map/TrackingMap';
import { TrackingBottomSheet, type TrackingBottomSheetRef } from '../../components/BottomSheet/TrackingBottomSheet';
import { useRideSimulation } from '../../hooks/useRideSimulation';
import { COLORS } from '../../constants';
import { LayoutGrid } from 'lucide-react-native';
import { ExtensionBottomSheet } from '../../components/BottomSheet/ExtensionBottomSheet';
import { FareTicker } from '../../components/UI/FareTicker';
import { SimulationDevToolsProvider, useSimulation } from '../../components/Debug/SimulationDevTools';
import { Captain } from '../../types';

const TrackingView = () => {
  const { selectCaptain, confirmBooking, cancelRide, extendRide, endRide } = useRideSimulation();
  const { toggleSimulationMode, isSimulationMode } = useSimulation();
  const [isSheetVisible, setIsSheetVisible] = useState(true);
  const sheetRef = useRef<TrackingBottomSheetRef>(null);
  const badgeTapCount = useRef(0);
  const lastTapTime = useRef(0);

  const handleOpenSheet = useCallback(() => {
    setIsSheetVisible(true);
    sheetRef.current?.present();
  }, []);

  const handleSelectCaptain = useCallback((captain: Captain) => {
    selectCaptain(captain);
    handleOpenSheet();
  }, [selectCaptain, handleOpenSheet]);

  const handleDismiss = useCallback(() => {
    setIsSheetVisible(false);
  }, []);

  const handleBadgePress = () => {
    const now = Date.now();
    if (now - lastTapTime.current < 500) {
      badgeTapCount.current += 1;
    } else {
      badgeTapCount.current = 1;
    }
    lastTapTime.current = now;

    if (badgeTapCount.current >= 3) {
      toggleSimulationMode();
      badgeTapCount.current = 0;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <TrackingMap onSelectCaptain={handleSelectCaptain} />

      <View style={styles.topOverlay} pointerEvents="box-none">
        <View style={styles.topBar} pointerEvents="box-none">
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={handleBadgePress}
            style={[styles.appBadge, isSimulationMode && { backgroundColor: COLORS.warning }]}
          >
            <Text style={styles.appBadgeText}>
              {isSimulationMode ? 'SIMULATION' : 'RIDER'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {!isSheetVisible && (
        <TouchableOpacity
          style={styles.openSheetBtn}
          activeOpacity={0.8}
          onPress={handleOpenSheet}
        >
          <LayoutGrid size={24} color={COLORS.white} strokeWidth={2.5} />
        </TouchableOpacity>
      )}

      <TrackingBottomSheet
        ref={sheetRef}
        onSelect={handleSelectCaptain}
        onConfirm={confirmBooking}
        onCancel={cancelRide}
        onDismiss={handleDismiss}
      />

      <ExtensionBottomSheet onExtend={extendRide} onEnd={endRide} />
      <FareTicker />
    </View>
  );
};

export const TrackingScreen: React.FC = () => {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SimulationDevToolsProvider>
        <TrackingView />
      </SimulationDevToolsProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topOverlay: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  appBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  appBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
  },
  sosBtn: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  sosBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  openSheetBtn: {
    position: 'absolute',
    bottom: 32,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 100,
  },
});

