import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Search, MapPin } from 'lucide-react-native';
import { COLORS } from '../../../constants';
import { useTrackingStore } from '../../../ride/store/trackingStore';

interface WhereToButtonProps {
  onPress: () => void;
}

export const WhereToButton = ({ onPress }: WhereToButtonProps) => {
  const selectedDestination = useTrackingStore((s) => s.selectedDestination);
  const status = useTrackingStore((s) => s.status);

  // Only show if we are in searching or nearby state
  if (status !== 'searching' && status !== 'captains_nearby' && status !== 'captain_selected') {
    return null;
  }

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.content}>
        <View style={styles.iconBox}>
          {selectedDestination ? (
            <MapPin size={20} color={COLORS.primary} strokeWidth={2.5} />
          ) : (
            <Search size={20} color={COLORS.textSecondary} strokeWidth={2.5} />
          )}
        </View>
        <View style={styles.textBox}>
          <Text style={styles.label}>
            {selectedDestination ? 'Destination set' : 'Where to?'}
          </Text>
          <Text style={styles.value} numberOfLines={1}>
            {selectedDestination ? selectedDestination.name : 'Search for a location...'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    height: 64,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textBox: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
});
