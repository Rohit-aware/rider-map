import React, { useRef, useEffect, useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Animated } from 'react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { Star } from 'lucide-react-native';
import { useTrackingStore } from '../store/trackingStore';
import { COLORS } from '../../constants';
import { CaptainCard } from '../../components/UI/CaptainCard';

interface RatingBottomSheetProps {
  onComplete: () => void;
}

export const RatingBottomSheet = ({ onComplete }: RatingBottomSheetProps) => {
  const status = useTrackingStore((s) => s.status);
  const captain = useTrackingStore((s) => s.captain);
  const sheetRef = useRef<TrueSheet>(null);
  const [rating, setRating] = useState(0);

  const isVisible = status === 'rating_pending';

  useEffect(() => {
    if (isVisible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [isVisible]);

  const handleRating = (value: number) => {
    setRating(value);
    setTimeout(() => {
      sheetRef.current?.dismiss();
      onComplete();
    }, 800);
  };

  return (
    <TrueSheet
      ref={sheetRef}
      detents={['auto']}
      backgroundColor={COLORS.surface}
      cornerRadius={24}
      grabber
      onDidDismiss={onComplete}
      dismissible={false}
    >
      <View style={styles.container}>
        <Text style={styles.title}>How was your ride?</Text>
        <Text style={styles.subtitle}>Rate your trip with {captain?.name}</Text>

        {captain && (
          <View style={styles.cardContainer}>
            <CaptainCard captain={captain} />
          </View>
        )}

        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => handleRating(star)}
              style={styles.starBtn}
            >
              <Star
                size={40}
                fill={rating >= star ? COLORS.warning : 'transparent'}
                color={rating >= star ? COLORS.warning : COLORS.border}
                strokeWidth={1.5}
              />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.skipBtn} onPress={onComplete}>
          <Text style={styles.skipText}>Not now</Text>
        </TouchableOpacity>
      </View>
    </TrueSheet>
  );
};

const styles = StyleSheet.create({
  container: { padding: 24, paddingBottom: 40, alignItems: 'center' },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '900', textAlign: 'center' },
  subtitle: { color: COLORS.textSecondary, fontSize: 15, marginTop: 8, marginBottom: 24 },
  cardContainer: { width: '100%', marginBottom: 32 },
  starsContainer: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  starBtn: { padding: 4 },
  skipBtn: { padding: 12 },
  skipText: { color: COLORS.textMuted, fontWeight: '700', fontSize: 14 },
});
