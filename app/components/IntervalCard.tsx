import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, intervalColorMap, intensityLabelMap, IntervalColorTag } from '../constants/colors';
import { IntervalConfig } from '../utils/storage';

interface IntervalCardProps {
  interval: IntervalConfig;
  index: number;
  total: number;
  onUpdateDuration: (id: string, duration: number) => void;
  onDelete: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}

export default function IntervalCard({
  interval,
  index,
  total,
  onUpdateDuration,
  onDelete,
  onMoveUp,
  onMoveDown,
}: IntervalCardProps) {
  const accentColor = intervalColorMap[interval.color] || Colors.accent;
  const intensityLabel = intensityLabelMap[interval.color] || 'MITTEL';

  return (
    <View style={[styles.card, { borderLeftColor: accentColor }]}>
      <View style={styles.content}>
        <View style={styles.info}>
          <Text style={styles.name}>{interval.name.toUpperCase()}</Text>
          <Text style={styles.detail}>
            {intensityLabel}
          </Text>
        </View>

        <View style={styles.actions}>
          <View style={styles.durationControl}>
            <TouchableOpacity
              style={styles.durationBtn}
              onPress={() => onUpdateDuration(interval.id, Math.max(5, interval.duration - 5))}
            >
              <Text style={styles.durationBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.durationValue}>{interval.duration}s</Text>
            <TouchableOpacity
              style={styles.durationBtn}
              onPress={() => onUpdateDuration(interval.id, interval.duration + 5)}
            >
              <Text style={styles.durationBtnText}>+</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.arrows}>
            <TouchableOpacity
              onPress={() => onMoveUp(index)}
              disabled={index === 0}
              style={[styles.arrowBtn, index === 0 && styles.arrowDisabled]}
            >
              <Text style={styles.arrowText}>△</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onMoveDown(index)}
              disabled={index === total - 1}
              style={[styles.arrowBtn, index === total - 1 && styles.arrowDisabled]}
            >
              <Text style={styles.arrowText}>▽</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => onDelete(interval.id)} style={styles.deleteBtn}>
            <Text style={styles.deleteText}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 5,
    padding: 16,
    marginBottom: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  detail: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  arrows: {
    gap: 4,
  },
  arrowBtn: {
    width: 32,
    height: 28,
    borderRadius: 6,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  arrowDisabled: {
    opacity: 0.3,
  },
  arrowText: {
    color: Colors.textPrimary,
    fontSize: 14,
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  deleteText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  durationControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: 6,
  },
  durationBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceLight,
  },
  durationBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  durationValue: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
    minWidth: 32,
    textAlign: 'center',
  },
});
