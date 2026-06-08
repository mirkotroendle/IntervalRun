import React, { useEffect, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { Colors, intervalColorMap, intervalTintMap } from '../constants/colors';
import { TrainingConfig } from '../utils/storage';
import { useGPS } from '../hooks/useGPS';
import { formatPace } from '../utils/speedCalc';
import { useIntervalTimer, IntervalResult } from '../hooks/useIntervalTimer';
import CountdownBar from '../components/CountdownBar';

export default function RunScreen({ route, navigation }: any) {
  useKeepAwake();

  const { config } = route.params as { config: TrainingConfig };

  const gps = useGPS();
  const gpsPointsGetterRef = useRef(() => gps.allPoints);

  useEffect(() => {
    gpsPointsGetterRef.current = () => gps.allPoints;
  }, [gps.allPoints]);

  const handleComplete = useCallback(
    (results: IntervalResult[]) => {
      gps.stopTracking();
      navigation.replace('Auswertung', { results, config });
    },
    [gps, navigation, config]
  );

  const timer = useIntervalTimer({
    config,
    onComplete: handleComplete,
    getAllGpsPoints: () => gpsPointsGetterRef.current(),
  });

  useEffect(() => {
    gps.startTracking();
    timer.start();
    return () => { gps.stopTracking(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePauseResume = useCallback(() => {
    if (timer.isPaused) { timer.resume(); gps.resumeTracking(); }
    else { timer.pause(); gps.pauseTracking(); }
  }, [timer, gps]);

  const handleAbort = useCallback(() => { timer.abort(); }, [timer]);

  const currentColor = timer.currentInterval?.color || 'green';
  const tintColor = intervalTintMap[currentColor] || 'rgba(67,160,71,0.08)';
  const accentColor = intervalColorMap[currentColor] || Colors.accent;

  // Phase-specific colors
  const phaseColor = timer.phase === 'warmup' ? Colors.success
    : timer.phase === 'cooldown' ? Colors.intervalPause
    : accentColor;

  const phaseTint = timer.phase === 'warmup' ? 'rgba(67,160,71,0.08)'
    : timer.phase === 'cooldown' ? 'rgba(92,107,188,0.08)'
    : tintColor;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: phaseTint }]} />

      {/* GPS Status */}
      {!gps.gpsAvailable && (
        <View style={styles.gpsWarning}>
          <Text style={styles.gpsWarningText}>
            {gps.permissionDenied ? '⚠ GPS-Berechtigung verweigert' : '⚠ GPS nicht verfügbar'}
          </Text>
        </View>
      )}

      {/* Phase & Round Badge */}
      <View style={styles.badgeRow}>
        <View style={[styles.phaseBadge, { backgroundColor: phaseColor }]}>
          <Text style={styles.phaseBadgeText}>
            {timer.phase === 'warmup' ? 'AUFWÄRMEN'
              : timer.phase === 'cooldown' ? 'AUSLAUFEN'
              : `RUNDE ${timer.currentRound} / ${config.rounds}`}
          </Text>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.center}>
        <Text style={[styles.intervalName, { color: phaseColor }]}>
          {timer.phaseName || '—'}
        </Text>
        <Text style={styles.countdown}>{timer.secondsRemaining}</Text>
        <Text style={styles.countdownLabel}>Sekunden</Text>

        <View style={styles.progressContainer}>
          <CountdownBar progress={timer.progress} color={phaseColor} height={10} />
        </View>

        <View style={styles.nextRow}>
          <Text style={styles.nextLabel}>Nächstes:</Text>
          <Text style={styles.nextValue}>
            {timer.phase === 'warmup' ? (timer.nextInterval?.name || 'Intervall')
              : timer.phase === 'interval' && !timer.nextInterval && config.cooldownDuration > 0 ? 'Auslaufen'
              : timer.nextInterval?.name || 'Ende'}
          </Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{formatTime(timer.totalElapsed)}</Text>
          <Text style={styles.statLabel}>Gesamt</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{gps.gpsAvailable ? formatPace(gps.currentSpeed) : '—'}</Text>
          <Text style={styles.statLabel}>min/km</Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={[styles.controlBtn, styles.pauseBtn]} onPress={handlePauseResume}>
          <Text style={styles.pauseBtnText}>{timer.isPaused ? '▶  Weiter' : '⏸  Pause'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.controlBtn, styles.abortBtn]} onPress={handleAbort}>
          <Text style={styles.abortBtnText}>✕  Abbrechen</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, justifyContent: 'space-between', paddingTop: 60, paddingBottom: 40 },
  gpsWarning: { backgroundColor: 'rgba(255,152,0,0.15)', paddingVertical: 8, paddingHorizontal: 20, alignItems: 'center' },
  gpsWarningText: { color: Colors.warning, fontSize: 13, fontWeight: '600' },
  badgeRow: { alignItems: 'center', marginBottom: 10 },
  phaseBadge: { paddingVertical: 6, paddingHorizontal: 18, borderRadius: 20 },
  phaseBadgeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  intervalName: { fontSize: 32, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 3, marginBottom: 20, textAlign: 'center' },
  countdown: { fontSize: 100, fontWeight: '200', color: Colors.textPrimary, lineHeight: 110, fontVariant: ['tabular-nums'] },
  countdownLabel: { fontSize: 16, color: Colors.textMuted, marginTop: -4, marginBottom: 24 },
  progressContainer: { width: '100%', marginBottom: 30 },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nextLabel: { color: Colors.textMuted, fontSize: 14 },
  nextValue: { color: Colors.textSecondary, fontSize: 15, fontWeight: '600' },
  statsContainer: { flexDirection: 'row', marginHorizontal: 20, backgroundColor: Colors.surfaceLight, borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: Colors.border },
  statBox: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: Colors.border },
  statValue: { fontSize: 28, fontWeight: '700', color: Colors.textPrimary, fontVariant: ['tabular-nums'] },
  statLabel: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  controls: { flexDirection: 'row', paddingHorizontal: 20, gap: 12 },
  controlBtn: { flex: 1, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  pauseBtn: { backgroundColor: Colors.buttonPrimary },
  pauseBtnText: { color: Colors.buttonPrimaryText, fontSize: 16, fontWeight: '800' },
  abortBtn: { backgroundColor: 'rgba(229,57,53,0.1)', borderWidth: 1, borderColor: Colors.danger },
  abortBtnText: { color: Colors.danger, fontSize: 16, fontWeight: '700' },
});
