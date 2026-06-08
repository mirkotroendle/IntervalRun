import AsyncStorage from '@react-native-async-storage/async-storage';
import { IntervalColorTag } from '../constants/colors';

const PRESETS_KEY = 'intervalrun_presets';
const RUN_HISTORY_KEY = 'intervalrun_run_history';

export interface IntervalConfig {
  id: string;
  name: string;
  duration: number; // seconds
  color: IntervalColorTag;
}

export interface TrainingConfig {
  warmupDuration: number;   // seconds, 0 = no warmup
  cooldownDuration: number; // seconds, 0 = no cooldown
  intervals: IntervalConfig[];
  rounds: number;
}

export interface Preset {
  name: string;
  warmupDuration: number;
  cooldownDuration: number;
  intervals: IntervalConfig[];
  rounds: number;
}

export interface RunRecord {
  id: string;
  date: string;              // ISO date string
  config: TrainingConfig;
  totalDuration: number;     // actual total seconds
  totalDistance: number;      // meters
  avgSpeed: number;          // km/h
}

// ─── Presets ───────────────────────────────────────────────

/**
 * Load all saved presets from AsyncStorage.
 */
export async function loadPresets(): Promise<Preset[]> {
  try {
    const raw = await AsyncStorage.getItem(PRESETS_KEY);
    if (raw) {
      return JSON.parse(raw) as Preset[];
    }
    return [];
  } catch (e) {
    console.error('Failed to load presets:', e);
    return [];
  }
}

/**
 * Save a new preset. Appends to the existing list.
 */
export async function savePreset(preset: Preset): Promise<void> {
  try {
    const existing = await loadPresets();
    // Replace if same name exists
    const idx = existing.findIndex((p) => p.name === preset.name);
    if (idx >= 0) {
      existing[idx] = preset;
    } else {
      existing.push(preset);
    }
    await AsyncStorage.setItem(PRESETS_KEY, JSON.stringify(existing));
  } catch (e) {
    console.error('Failed to save preset:', e);
  }
}

/**
 * Delete a preset by name.
 */
export async function deletePreset(name: string): Promise<void> {
  try {
    const existing = await loadPresets();
    const filtered = existing.filter((p) => p.name !== name);
    await AsyncStorage.setItem(PRESETS_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to delete preset:', e);
  }
}

// ─── Run History ──────────────────────────────────────────

/**
 * Save a completed run to history.
 */
export async function saveRunRecord(record: RunRecord): Promise<void> {
  try {
    const existing = await loadRunHistory();
    existing.unshift(record); // newest first
    await AsyncStorage.setItem(RUN_HISTORY_KEY, JSON.stringify(existing));
  } catch (e) {
    console.error('Failed to save run record:', e);
  }
}

/**
 * Load all run records from history (newest first).
 */
export async function loadRunHistory(): Promise<RunRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(RUN_HISTORY_KEY);
    if (raw) {
      return JSON.parse(raw) as RunRecord[];
    }
    return [];
  } catch (e) {
    console.error('Failed to load run history:', e);
    return [];
  }
}

/**
 * Delete a single run record by ID.
 */
export async function deleteRunRecord(id: string): Promise<void> {
  try {
    const existing = await loadRunHistory();
    const filtered = existing.filter((r) => r.id !== id);
    await AsyncStorage.setItem(RUN_HISTORY_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to delete run record:', e);
  }
}
