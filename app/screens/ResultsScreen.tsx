import React, { useMemo, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, intervalColorMap } from '../constants/colors';
import { IntervalResult } from '../hooks/useIntervalTimer';
import { TrainingConfig, saveRunRecord, RunRecord } from '../utils/storage';
import { calcAverageSpeed, calcTotalDistance, formatPace } from '../utils/speedCalc';
import StatRow from '../components/StatRow';

export default function ResultsScreen({ route, navigation }: any) {
  const { results, config } = route.params as {
    results: IntervalResult[];
    config: TrainingConfig;
  };
  const savedRef = useRef(false);

  const stats = useMemo(() => {
    let totalDistance = 0;
    let totalTime = 0;
    let fastest: { name: string; speed: number } | null = null;

    const intervalStats = results.map((r) => {
      const distance = calcTotalDistance(r.gpsPoints);
      const avgSpeed = calcAverageSpeed(r.gpsPoints);
      totalDistance += distance;
      totalTime += r.actualDuration;
      if (!fastest || avgSpeed > fastest.speed) {
        fastest = { name: r.name, speed: avgSpeed };
      }
      return {
        name: r.name, color: r.color, round: r.round,
        targetDuration: r.targetDuration, actualDuration: r.actualDuration,
        avgSpeed, distance, phase: r.phase,
      };
    });

    const overallAvgSpeed = totalTime > 0 ? (totalDistance / totalTime) * 3.6 : 0;
    const fastestInterval = fastest as { name: string; speed: number } | null;
    return { intervalStats, totalDistance, totalTime, overallAvgSpeed, fastestInterval };
  }, [results]);

  // Auto-save run on mount
  useEffect(() => {
    if (savedRef.current) return;
    savedRef.current = true;

    const record: RunRecord = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      date: new Date().toISOString(),
      config,
      totalDuration: stats.totalTime,
      totalDistance: stats.totalDistance,
      avgSpeed: stats.overallAvgSpeed,
    };
    saveRunRecord(record);
  }, [config, stats]);

  const handleRepeat = () => {
    navigation.navigate('Intervalle', { preload: { config } });
  };
  const handleNew = () => {
    navigation.navigate('Intervalle', { preload: null });
  };

  const warmupResults = stats.intervalStats.filter((s) => s.phase === 'warmup');
  const intervalResults = stats.intervalStats.filter((s) => s.phase === 'interval');
  const cooldownResults = stats.intervalStats.filter((s) => s.phase === 'cooldown');

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Auswertung</Text>
        <Text style={styles.subtitle}>
          {results.length > 0 ? 'Hier ist deine Zusammenfassung' : 'Keine Daten vorhanden'}
        </Text>

        {/* Total Stats */}
        <View style={styles.totalCard}>
          <Text style={styles.cardTitle}>Gesamt</Text>
          <StatRow label="Gesamtzeit" value={formatDuration(stats.totalTime)} />
          <StatRow label="Gesamtdistanz" value={`${(stats.totalDistance / 1000).toFixed(2)} km`} />
          <StatRow label="Ø Geschwindigkeit" value={`${formatPace(stats.overallAvgSpeed)} min/km`} highlight />
          {stats.fastestInterval && (
            <StatRow label="Schnellstes Intervall" value={`${stats.fastestInterval.name} (${formatPace(stats.fastestInterval.speed)} min/km)`} color={Colors.accent} />
          )}
        </View>

        {/* Warmup */}
        {warmupResults.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Aufwärmen</Text>
            {warmupResults.map((s, idx) => renderIntervalRow(s, idx))}
          </>
        )}

        {/* Intervals */}
        {intervalResults.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Intervalle</Text>
            {intervalResults.map((s, idx) => renderIntervalRow(s, idx))}
          </>
        )}

        {/* Cooldown */}
        {cooldownResults.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Auslaufen</Text>
            {cooldownResults.map((s, idx) => renderIntervalRow(s, idx))}
          </>
        )}
      </ScrollView>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.repeatBtn} onPress={handleRepeat}>
          <Text style={styles.repeatBtnText}>🔁 Nochmal</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.newBtn} onPress={handleNew}>
          <Text style={styles.newBtnText}>✨ Neu</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function renderIntervalRow(s: any, idx: number) {
  return (
    <View key={idx} style={[styles.intervalRow, { borderLeftColor: intervalColorMap[s.color] || Colors.accent }]}>
      <View style={styles.intervalHeader}>
        <Text style={styles.intervalName}>{s.name}</Text>
        {s.round > 0 && <Text style={styles.intervalRound}>R{s.round}</Text>}
      </View>
      <View style={styles.intervalDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Soll</Text>
          <Text style={styles.detailValue}>{formatDuration(s.targetDuration)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Ist</Text>
          <Text style={styles.detailValue}>{formatDuration(s.actualDuration)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Ø min/km</Text>
          <Text style={styles.detailValue}>{formatPace(s.avgSpeed)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Distanz</Text>
          <Text style={styles.detailValue}>{s.distance.toFixed(0)} m</Text>
        </View>
      </View>
    </View>
  );
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m === 0) return `${s}s`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 30 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: 14, color: Colors.textSecondary, marginBottom: 24 },
  totalCard: { backgroundColor: Colors.surfaceLight, borderRadius: 16, overflow: 'hidden', marginBottom: 24, borderWidth: 1, borderColor: Colors.border },
  cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, padding: 16, paddingBottom: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12, letterSpacing: 1, textTransform: 'uppercase' },
  intervalRow: { backgroundColor: Colors.surfaceLight, borderRadius: 12, padding: 14, marginBottom: 8, borderLeftWidth: 4, borderWidth: 1, borderColor: Colors.border },
  intervalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  intervalName: { color: Colors.textPrimary, fontSize: 15, fontWeight: '700' },
  intervalRound: { color: Colors.textMuted, fontSize: 12, fontWeight: '600', backgroundColor: Colors.surfaceLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  intervalDetails: { flexDirection: 'row', gap: 8 },
  detailItem: { flex: 1, backgroundColor: Colors.background, borderRadius: 8, padding: 8, alignItems: 'center' },
  detailLabel: { color: Colors.textMuted, fontSize: 10, marginBottom: 2 },
  detailValue: { color: Colors.textPrimary, fontSize: 13, fontWeight: '700' },
  buttons: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 30, gap: 12 },
  repeatBtn: { flex: 1, backgroundColor: Colors.buttonPrimary, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  repeatBtnText: { color: Colors.buttonPrimaryText, fontSize: 16, fontWeight: '800' },
  newBtn: { flex: 1, backgroundColor: Colors.surfaceLight, borderRadius: 14, paddingVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  newBtnText: { color: Colors.textPrimary, fontSize: 16, fontWeight: '700' },
});
