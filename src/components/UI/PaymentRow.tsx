import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../../constants';

export const PaymentRow: React.FC = () => (
  <View style={styles.paymentRow}>
    <Text style={styles.paymentLabel}>Payment via</Text>
    <TouchableOpacity style={styles.paymentMethod} activeOpacity={0.6}>
      <Text style={styles.paymentIcon}>💵</Text>
      <Text style={styles.paymentText}>Cash</Text>
      <Text style={styles.paymentArrow}>▾</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  paymentLabel: {
    color: COLORS.text,
    fontSize: 15,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  paymentIcon: {
    fontSize: 16,
  },
  paymentText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  paymentArrow: {
    color: COLORS.primary,
    fontSize: 14,
    marginLeft: 2,
  },
});
