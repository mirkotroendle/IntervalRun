import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

interface StatRowProps {
  label: string;
  value: string;
  highlight?: boolean;
  color?: string;
}

export default function StatRow({ label, value, highlight, color }: StatRowProps) {
  return (
    <View style={[styles.row, highlight && styles.rowHighlight]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowHighlight: {
    backgroundColor: 'rgba(229, 57, 53, 0.04)',
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 14,
    flex: 1,
  },
  value: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'right',
  },
});
