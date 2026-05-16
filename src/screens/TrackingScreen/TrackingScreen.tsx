import { View, StyleSheet, StatusBar, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { TrackingMap } from '../../components/Map/TrackingMap';
import { TrackingBottomSheet } from '../../ride/components/TrackingBottomSheet';
import { ExtensionBottomSheet } from '../../ride/components/ExtensionBottomSheet';
import { RatingBottomSheet } from '../../ride/components/RatingBottomSheet';
import { useRideLifecycle } from '../../ride/hooks/useRideLifecycle';
import { COLORS } from '../../constants';
import { LayoutGrid } from 'lucide-react-native';
import { FareTicker } from '../../components/UI/FareTicker';
import { SimulationDevToolsProvider } from '../../components/Debug/SimulationDevTools';

const TrackingView = () => {
  const navigation = useNavigation<any>();
  const { confirmBooking, cancelRide, extendRide, endRide, completeRating, handleOpenSheet, handleSelectCaptain, sheetRef } = useRideLifecycle();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      <TrackingMap onSelectCaptain={handleSelectCaptain} />
      <Pressable
        style={styles.openSheetBtn}
        onPress={handleOpenSheet}
      >
        <LayoutGrid size={24} color={COLORS.white} strokeWidth={2.5} />
      </Pressable>

      <TrackingBottomSheet
        ref={sheetRef}
        onSelect={handleSelectCaptain}
        onConfirm={confirmBooking}
        onCancel={cancelRide}
        onSearchDestination={() => navigation.navigate('PlaceSearch')}
      />

      <ExtensionBottomSheet
        onExtend={extendRide}
        onEnd={endRide}
      />

      <RatingBottomSheet
        onComplete={completeRating}
      />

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
  root: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, backgroundColor: COLORS.background },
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
