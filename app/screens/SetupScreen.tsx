import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Colors, IntervalColorTag, intervalColorMap, intensityLabelMap } from '../constants/colors';
import { IntervalConfig, Preset, TrainingConfig, loadPresets, savePreset, deletePreset } from '../utils/storage';
import IntervalCard from '../components/IntervalCard';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

const INTERVAL_TEMPLATES: { name: string; duration: number; color: IntervalColorTag }[] = [
  { name: 'Sprint', duration: 30, color: 'red' },
  { name: 'Joggen', duration: 60, color: 'green' },
  { name: 'Gehen', duration: 45, color: 'orange' },
  { name: 'Pause', duration: 45, color: 'blue' },
];

export default function SetupScreen({ navigation, route }: any) {
  const [intervals, setIntervals] = useState<IntervalConfig[]>([
    { id: generateId(), name: 'Sprint', duration: 30, color: 'red' },
    { id: generateId(), name: 'Pause', duration: 45, color: 'blue' },
  ]);
  const [rounds, setRounds] = useState(4);
  const [warmupDuration, setWarmupDuration] = useState(60);
  const [cooldownDuration, setCooldownDuration] = useState(60);
  const [showInfoCard, setShowInfoCard] = useState(true);
  const [templateModalVisible, setTemplateModalVisible] = useState(false);

  // Preset modals
  const [presetModalVisible, setPresetModalVisible] = useState(false);
  const [savedPresets, setSavedPresets] = useState<Preset[]>([]);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [presetName, setPresetName] = useState('');

  // Handle preload from Results screen
  useEffect(() => {
    const preload = route?.params?.preload;
    if (preload === null) {
      setIntervals([{ id: generateId(), name: 'Sprint', duration: 30, color: 'red' }]);
      setRounds(4);
      setWarmupDuration(60);
      setCooldownDuration(60);
    } else if (preload) {
      setIntervals(preload.config.intervals.map((i: IntervalConfig) => ({ ...i, id: generateId() })));
      setRounds(preload.config.rounds);
      setWarmupDuration(preload.config.warmupDuration || 60);
      setCooldownDuration(preload.config.cooldownDuration || 60);
    }
  }, [route?.params?.preload]);

  const addInterval = useCallback((template: typeof INTERVAL_TEMPLATES[0]) => {
    setIntervals((prev) => [...prev, { ...template, id: generateId() }]);
    setTemplateModalVisible(false);
  }, []);

  const deleteInterval = useCallback((id: string) => {
    setIntervals((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const moveUp = useCallback((index: number) => {
    if (index <= 0) return;
    setIntervals((prev) => {
      const arr = [...prev];
      [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];
      return arr;
    });
  }, []);

  const moveDown = useCallback((index: number) => {
    setIntervals((prev) => {
      if (index >= prev.length - 1) return prev;
      const arr = [...prev];
      [arr[index], arr[index + 1]] = [arr[index + 1], arr[index]];
      return arr;
    });
  }, []);

  const updateIntervalDuration = useCallback((id: string, newDuration: number) => {
    setIntervals((prev) =>
      prev.map((item) => (item.id === id ? { ...item, duration: newDuration } : item))
    );
  }, []);

  // Calculated values
  const intervalDurationPerRound = intervals.reduce((sum, i) => sum + i.duration, 0);
  const totalPlannedSeconds = warmupDuration + (intervalDurationPerRound * rounds) + cooldownDuration;

  const handleSavePreset = useCallback(async () => {
    if (!presetName.trim()) {
      Alert.alert('Fehler', 'Bitte gib einen Namen ein.');
      return;
    }
    await savePreset({
      name: presetName.trim(),
      intervals,
      rounds,
      warmupDuration,
      cooldownDuration,
    });
    setSaveModalVisible(false);
    setPresetName('');
    Alert.alert('Gespeichert', `Preset "${presetName.trim()}" wurde gespeichert.`);
  }, [presetName, intervals, rounds, warmupDuration, cooldownDuration]);

  const handleLoadPresets = useCallback(async () => {
    const presets = await loadPresets();
    setSavedPresets(presets);
    setPresetModalVisible(true);
  }, []);

  const handleSelectPreset = useCallback((preset: Preset) => {
    setIntervals(preset.intervals.map((i) => ({ ...i, id: generateId() })));
    setRounds(preset.rounds);
    setWarmupDuration(preset.warmupDuration || 60);
    setCooldownDuration(preset.cooldownDuration || 60);
    setPresetModalVisible(false);
  }, []);

  const handleDeletePreset = useCallback(async (name: string) => {
    await deletePreset(name);
    const presets = await loadPresets();
    setSavedPresets(presets);
  }, []);

  const validate = useCallback((): boolean => {
    if (intervals.length === 0) {
      Alert.alert('Fehler', 'Füge mindestens ein Intervall hinzu.');
      return false;
    }
    for (const interval of intervals) {
      if (interval.duration < 5) {
        Alert.alert('Fehler', `"${interval.name}" muss mindestens 5 Sekunden lang sein.`);
        return false;
      }
    }
    if (rounds < 1) {
      Alert.alert('Fehler', 'Mindestens 1 Runde erforderlich.');
      return false;
    }
    return true;
  }, [intervals, rounds]);

  const handleStart = useCallback(() => {
    if (!validate()) return;
    const config: TrainingConfig = {
      warmupDuration,
      cooldownDuration,
      intervals,
      rounds,
    };
    navigation.navigate('Laufen', { config });
  }, [intervals, rounds, warmupDuration, cooldownDuration, navigation, validate]);

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

        {/* ── Header ── */}
        <View style={styles.headerRow}>
          <Text style={styles.logo}>
            INTERVAL <Text style={styles.logoAccent}>RUN</Text>
          </Text>
          <View style={styles.gpsIndicator}>
            <Text style={styles.gpsText}>GPS</Text>
            <View style={styles.gpsBars}>
              <View style={[styles.gpsBar, styles.gpsBarActive, { height: 6 }]} />
              <View style={[styles.gpsBar, styles.gpsBarActive, { height: 10 }]} />
              <View style={[styles.gpsBar, styles.gpsBarActive, { height: 14 }]} />
            </View>
          </View>
        </View>

        {/* ── Geplante Dauer ── */}
        <Text style={styles.bigTimer}>{formatTimeLarge(totalPlannedSeconds)}</Text>
        <Text style={styles.bigTimerLabel}>Geplante Dauer</Text>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{intervals.length}</Text>
            <Text style={styles.statLabel}>Intervalle</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{rounds}</Text>
            <Text style={styles.statLabel}>Runden</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatTimeShort(intervalDurationPerRound)}</Text>
            <Text style={styles.statLabel}>Pro Runde</Text>
          </View>
        </View>

        {/* ── Info Card ── */}
        {showInfoCard && (
          <View style={styles.infoCard}>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>HEY, ERSTELLE DEIN TRAINING</Text>
              <Text style={styles.infoText}>
                <Text style={styles.infoBold}>Aufwärmen</Text> und{' '}
                <Text style={styles.infoBold}>Auslaufen</Text> laufen separat
                {' — '}sie zählen nicht zu deinen Runden.
              </Text>
            </View>
            <TouchableOpacity onPress={() => setShowInfoCard(false)} style={styles.infoClose}>
              <Text style={styles.infoCloseText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── AUFWÄRMEN ── */}
        <Text style={styles.sectionTitle}>AUFWÄRMEN</Text>
        <View style={[styles.phaseCard, { borderLeftColor: Colors.success }]}>
          <View style={styles.phaseInfo}>
            <Text style={styles.phaseName}>AUFWÄRMEN</Text>
            <Text style={styles.phaseSubtitle}>{warmupDuration}s · zählt nicht zu Runden</Text>
          </View>
          <View style={styles.durationControl}>
            <TouchableOpacity style={styles.durationBtn} onPress={() => setWarmupDuration((d) => Math.max(0, d - 15))}>
              <Text style={styles.durationBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.durationValue}>{warmupDuration}s</Text>
            <TouchableOpacity style={styles.durationBtn} onPress={() => setWarmupDuration((d) => d + 15)}>
              <Text style={styles.durationBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── INTERVALLE ── */}
        <Text style={styles.sectionTitle}>INTERVALLE · ZÄHLEN IN RUNDEN</Text>
        {intervals.map((interval, index) => (
          <IntervalCard
            key={interval.id}
            interval={interval}
            index={index}
            total={intervals.length}
            onUpdateDuration={updateIntervalDuration}
            onDelete={deleteInterval}
            onMoveUp={moveUp}
            onMoveDown={moveDown}
          />
        ))}

        {/* Add Interval */}
        <TouchableOpacity style={styles.addBtn} onPress={() => setTemplateModalVisible(true)}>
          <Text style={styles.addBtnText}>+ INTERVALL HINZUFÜGEN</Text>
        </TouchableOpacity>

        {/* ── RUNDEN ── */}
        <View style={styles.roundsRow}>
          <Text style={styles.roundsLabel}>RUNDEN</Text>
          <View style={styles.roundsControl}>
            <TouchableOpacity style={styles.roundsBtn} onPress={() => setRounds((r) => Math.max(1, r - 1))}>
              <Text style={styles.roundsBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.roundsValue}>{rounds}</Text>
            <TouchableOpacity style={styles.roundsBtn} onPress={() => setRounds((r) => r + 1)}>
              <Text style={styles.roundsBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── AUSLAUFEN ── */}
        <Text style={styles.sectionTitle}>AUSLAUFEN</Text>
        <View style={[styles.phaseCard, { borderLeftColor: Colors.intervalPause }]}>
          <View style={styles.phaseInfo}>
            <Text style={styles.phaseName}>AUSLAUFEN</Text>
            <Text style={styles.phaseSubtitle}>{cooldownDuration}s · zählt nicht zu Runden</Text>
          </View>
          <View style={styles.durationControl}>
            <TouchableOpacity style={styles.durationBtn} onPress={() => setCooldownDuration((d) => Math.max(0, d - 15))}>
              <Text style={styles.durationBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.durationValue}>{cooldownDuration}s</Text>
            <TouchableOpacity style={styles.durationBtn} onPress={() => setCooldownDuration((d) => d + 15)}>
              <Text style={styles.durationBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Preset Buttons ── */}
        <View style={styles.presetRow}>
          <TouchableOpacity style={styles.presetBtn} onPress={() => setSaveModalVisible(true)}>
            <Text style={styles.presetBtnText}>💾 Preset speichern</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.presetBtn} onPress={handleLoadPresets}>
            <Text style={styles.presetBtnText}>📂 Preset laden</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── START Button ── */}
      <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
        <View style={styles.startBtnContent}>
          <View>
            <Text style={styles.startBtnTitle}>START</Text>
            <Text style={styles.startBtnSub}>Training beginnen</Text>
          </View>
          <Text style={styles.startBtnArrow}>→</Text>
        </View>
      </TouchableOpacity>

      {/* ── Template Modal ── */}
      <Modal visible={templateModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Intervall hinzufügen</Text>
            {INTERVAL_TEMPLATES.map((t, idx) => (
              <TouchableOpacity key={idx} style={[styles.templateItem, { borderLeftColor: intervalColorMap[t.color] }]} onPress={() => addInterval(t)}>
                <Text style={styles.templateName}>{t.name.toUpperCase()}</Text>
                <Text style={styles.templateDetail}>{intensityLabelMap[t.color]} · {t.duration}s</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setTemplateModalVisible(false)}>
              <Text style={styles.modalBtnCancelText}>Abbrechen</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Save Preset Modal ── */}
      <Modal visible={saveModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Preset speichern</Text>
            <TextInput style={styles.modalInput} placeholder="Preset-Name" placeholderTextColor={Colors.textMuted} value={presetName} onChangeText={setPresetName} />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setSaveModalVisible(false)}>
                <Text style={styles.modalBtnCancelText}>Abbrechen</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnSave} onPress={handleSavePreset}>
                <Text style={styles.modalBtnSaveText}>Speichern</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Load Preset Modal ── */}
      <Modal visible={presetModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Preset laden</Text>
            {savedPresets.length === 0 ? (
              <Text style={styles.emptyText}>Keine Presets gespeichert.</Text>
            ) : (
              <FlatList
                data={savedPresets}
                keyExtractor={(item) => item.name}
                style={styles.presetList}
                renderItem={({ item }) => (
                  <View style={styles.presetItem}>
                    <TouchableOpacity style={styles.presetItemInfo} onPress={() => handleSelectPreset(item)}>
                      <Text style={styles.presetItemName}>{item.name}</Text>
                      <Text style={styles.presetItemDetail}>{item.intervals.length} Intervalle · {item.rounds} Runden</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.presetDeleteBtn} onPress={() => handleDeletePreset(item.name)}>
                      <Text style={styles.deleteText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                )}
              />
            )}
            <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setPresetModalVisible(false)}>
              <Text style={styles.modalBtnCancelText}>Schließen</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function formatTimeLarge(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function formatTimeShort(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },
  // Header
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 10 },
  logo: { fontSize: 22, fontWeight: '900', color: Colors.textPrimary, letterSpacing: 2 },
  logoAccent: { color: Colors.accent },
  gpsIndicator: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  gpsText: { fontSize: 11, fontWeight: '700', color: Colors.gpsActive, marginRight: 2 },
  gpsBars: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  gpsBar: { width: 4, borderRadius: 2 },
  gpsBarActive: { backgroundColor: Colors.gpsActive },
  // Big Timer
  bigTimer: { fontSize: 56, fontWeight: '200', color: Colors.textPrimary, textAlign: 'center', fontVariant: ['tabular-nums'], letterSpacing: 2 },
  bigTimerLabel: { fontSize: 14, color: Colors.textMuted, textAlign: 'center', marginBottom: 16 },
  // Stats Row
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary },
  statLabel: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  // Info Card
  infoCard: { flexDirection: 'row', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 16, marginBottom: 20 },
  infoContent: { flex: 1 },
  infoTitle: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary, marginBottom: 6 },
  infoText: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20 },
  infoBold: { fontWeight: '800', color: Colors.textPrimary },
  infoClose: { padding: 4, marginLeft: 8 },
  infoCloseText: { fontSize: 16, color: Colors.textMuted },
  // Section Title
  sectionTitle: { fontSize: 11, fontWeight: '800', color: Colors.textMuted, letterSpacing: 1.5, marginBottom: 10, marginTop: 4 },
  // Phase Card (Warmup/Cooldown)
  phaseCard: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: Colors.border, borderLeftWidth: 5, borderRadius: 12, padding: 16, marginBottom: 16 },
  phaseInfo: { flex: 1 },
  phaseName: { fontSize: 18, fontWeight: '900', color: Colors.textPrimary, letterSpacing: 1 },
  phaseSubtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  durationControl: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  durationBtn: { width: 36, height: 36, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surfaceLight },
  durationBtnText: { fontSize: 20, fontWeight: '600', color: Colors.textPrimary },
  durationValue: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, minWidth: 44, textAlign: 'center' },
  // Add Button
  addBtn: { borderWidth: 1.5, borderColor: Colors.border, borderStyle: 'dashed', borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 16 },
  addBtnText: { color: Colors.textPrimary, fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  // Rounds
  roundsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 16, marginBottom: 20 },
  roundsLabel: { color: Colors.textPrimary, fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  roundsControl: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  roundsBtn: { width: 36, height: 36, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surfaceLight },
  roundsBtnText: { color: Colors.textPrimary, fontSize: 20, fontWeight: '600' },
  roundsValue: { color: Colors.textPrimary, fontSize: 24, fontWeight: '900', minWidth: 30, textAlign: 'center' },
  // Preset Row
  presetRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  presetBtn: { flex: 1, backgroundColor: Colors.surfaceLight, borderRadius: 10, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  presetBtnText: { color: Colors.textPrimary, fontSize: 13, fontWeight: '600' },
  // Start Button
  startBtn: { backgroundColor: Colors.buttonPrimary, marginHorizontal: 20, marginBottom: 16, borderRadius: 14, paddingVertical: 18, paddingHorizontal: 24 },
  startBtnContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  startBtnTitle: { color: Colors.buttonPrimaryText, fontSize: 22, fontWeight: '900' },
  startBtnSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  startBtnArrow: { color: Colors.buttonPrimaryText, fontSize: 28, fontWeight: '300' },
  // Modals
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 30 },
  modalContent: { backgroundColor: Colors.background, borderRadius: 16, padding: 24, width: '100%', maxHeight: '70%', borderWidth: 1, borderColor: Colors.border },
  modalTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: 16 },
  modalInput: { backgroundColor: Colors.surfaceLight, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: Colors.textPrimary, fontSize: 15, borderWidth: 1, borderColor: Colors.border, marginBottom: 16 },
  modalButtons: { flexDirection: 'row', gap: 10 },
  modalBtnCancel: { flex: 1, backgroundColor: Colors.surfaceLight, borderRadius: 10, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  modalBtnCancelText: { color: Colors.textSecondary, fontSize: 15, fontWeight: '600' },
  modalBtnSave: { flex: 1, backgroundColor: Colors.buttonPrimary, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  modalBtnSaveText: { color: Colors.buttonPrimaryText, fontSize: 15, fontWeight: '700' },
  templateItem: { borderWidth: 1, borderColor: Colors.border, borderLeftWidth: 5, borderRadius: 10, padding: 14, marginBottom: 8 },
  templateName: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  templateDetail: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  emptyText: { color: Colors.textMuted, textAlign: 'center', paddingVertical: 24, fontSize: 14 },
  presetList: { maxHeight: 250, marginBottom: 16 },
  presetItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceLight, borderRadius: 10, padding: 14, marginBottom: 8 },
  presetItemInfo: { flex: 1 },
  presetItemName: { color: Colors.textPrimary, fontSize: 15, fontWeight: '600' },
  presetItemDetail: { color: Colors.textMuted, fontSize: 12, marginTop: 2 },
  presetDeleteBtn: { width: 30, height: 30, borderRadius: 6, backgroundColor: 'rgba(229,57,53,0.1)', alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  deleteText: { color: Colors.danger, fontSize: 14, fontWeight: '700' },
});
