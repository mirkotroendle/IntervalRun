import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Colors } from '../constants/colors';
import { RunRecord, loadRunHistory, deleteRunRecord } from '../utils/storage';
import { formatPace } from '../utils/speedCalc';

export default function ProgressScreen() {
  const [runs, setRuns] = useState<RunRecord[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadRunHistory().then(setRuns);
    }, [])
  );

  const handleDelete = useCallback(async (id: string) => {
    Alert.alert('Lauf löschen?', 'Möchtest du diesen Lauf wirklich löschen?', [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Löschen',
        style: 'destructive',
        onPress: async () => {
          await deleteRunRecord(id);
          const updated = await loadRunHistory();
          setRuns(updated);
        },
      },
    ]);
  }, []);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fortschritt</Text>
      <Text style={styles.subtitle}>Deine bisherigen Läufe</Text>

      {runs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🏃</Text>
          <Text style={styles.emptyText}>Noch keine Läufe gespeichert</Text>
          <Text style={styles.emptyHint}>Starte dein erstes Training!</Text>
        </View>
      ) : (
        <FlatList
          data={runs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.runCard}>
              <View style={styles.runHeader}>
                <View>
                  <Text style={styles.runDate}>{formatDate(item.date)}</Text>
                  <Text style={styles.runTime}>{formatTime(item.date)}</Text>
                </View>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                  <Text style={styles.deleteText}>✕</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.runStats}>
                <View style={styles.runStatItem}>
                  <Text style={styles.runStatValue}>{formatDuration(item.totalDuration)}</Text>
                  <Text style={styles.runStatLabel}>Dauer</Text>
                </View>
                <View style={styles.runStatItem}>
                  <Text style={styles.runStatValue}>{(item.totalDistance / 1000).toFixed(2)}</Text>
                  <Text style={styles.runStatLabel}>km</Text>
                </View>
                <View style={styles.runStatItem}>
                  <Text style={styles.runStatValue}>{formatPace(item.avgSpeed)}</Text>
                  <Text style={styles.runStatLabel}>min/km</Text>
                </View>
                <View style={styles.runStatItem}>
                  <Text style={styles.runStatValue}>{item.config.rounds}</Text>
                  <Text style={styles.runStatLabel}>Runden</Text>
                </View>
              </View>
              <View style={styles.runIntervals}>
                <Text style={styles.runIntervalsText}>
                  {item.config.intervals.map((i) => i.name).join(' → ')} × {item.config.rounds}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingTop: 10 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary, paddingHorizontal: 20, marginBottom: 4 },
  subtitle: { fontSize: 14, color: Colors.textSecondary, paddingHorizontal: 20, marginBottom: 20 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  emptyHint: { fontSize: 14, color: Colors.textMuted },
  listContent: { paddingHorizontal: 20, paddingBottom: 30 },
  runCard: { backgroundColor: Colors.surfaceLight, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.border },
  runHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  runDate: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  runTime: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  deleteBtn: { width: 28, height: 28, borderRadius: 6, backgroundColor: 'rgba(229,57,53,0.08)', alignItems: 'center', justifyContent: 'center' },
  deleteText: { color: Colors.danger, fontSize: 12, fontWeight: '700' },
  runStats: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  runStatItem: { flex: 1, backgroundColor: Colors.background, borderRadius: 10, padding: 10, alignItems: 'center' },
  runStatValue: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  runStatLabel: { fontSize: 10, color: Colors.textMuted, marginTop: 2 },
  runIntervals: { backgroundColor: Colors.background, borderRadius: 8, padding: 10 },
  runIntervalsText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
});
