import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTrackingStore } from '../../ride/store/trackingStore';
import { COLORS } from '../../constants';

export const FareTicker = () => {
  const totalFare = useTrackingStore((s) => s.totalFare);
  const status = useTrackingStore((s) => s.status);
  
  const animatedValue = React.useRef(new Animated.Value(totalFare)).current;
  const [displayFare, setDisplayFare] = React.useState(totalFare);

  React.useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: totalFare,
      duration: 300,
      useNativeDriver: false,
    }).start();

    const listener = animatedValue.addListener(({ value }) => {
      setDisplayFare(Math.round(value));
    });

    return () => animatedValue.removeListener(listener);
  }, [totalFare]);

  const isTripPhase = status === 'ride_started' || 
                      status === 'approaching_destination' || 
                      status === 'destination_reached' || 
                      status === 'extra_route_active';

  if (!isTripPhase) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Live Fare</Text>
      <Text style={styles.fare}>₹{displayFare}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 1000,
  },
  label: {
    color: '#9E9E9E',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  fare: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
});
