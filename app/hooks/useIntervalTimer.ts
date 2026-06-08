import { useState, useRef, useCallback, useEffect } from 'react';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { IntervalConfig, TrainingConfig } from '../utils/storage';
import { GpsPoint } from '../utils/speedCalc';

export type TimerPhase = 'warmup' | 'interval' | 'cooldown' | 'done';

export interface IntervalResult {
  name: string;
  color: string;
  targetDuration: number;
  actualDuration: number;
  gpsPoints: GpsPoint[];
  round: number;
  phase: TimerPhase;
}

interface UseIntervalTimerProps {
  config: TrainingConfig;
  onComplete: (results: IntervalResult[]) => void;
  getAllGpsPoints: () => GpsPoint[];
}

interface UseIntervalTimerResult {
  phase: TimerPhase;
  currentIntervalIndex: number;
  currentRound: number;
  secondsRemaining: number;
  totalElapsed: number;
  isRunning: boolean;
  isPaused: boolean;
  currentInterval: IntervalConfig | null;
  nextInterval: IntervalConfig | null;
  phaseName: string;
  start: () => void;
  pause: () => void;
  resume: () => void;
  abort: () => void;
  progress: number; // 0 to 1
}

export function useIntervalTimer({
  config,
  onComplete,
  getAllGpsPoints,
}: UseIntervalTimerProps): UseIntervalTimerResult {
  const { intervals, rounds, warmupDuration, cooldownDuration } = config;

  const [phase, setPhase] = useState<TimerPhase>(
    warmupDuration > 0 ? 'warmup' : 'interval'
  );
  const [currentIntervalIndex, setCurrentIntervalIndex] = useState(0);
  const [currentRound, setCurrentRound] = useState(1);
  const [secondsRemaining, setSecondsRemaining] = useState(
    warmupDuration > 0 ? warmupDuration : intervals.length > 0 ? intervals[0].duration : 0
  );
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resultsRef = useRef<IntervalResult[]>([]);
  const intervalStartTimeRef = useRef<number>(0);
  const intervalGpsStartIdxRef = useRef<number>(0);

  // Use refs to avoid stale closures
  const stateRef = useRef({
    phase: warmupDuration > 0 ? 'warmup' as TimerPhase : 'interval' as TimerPhase,
    currentIntervalIndex: 0,
    currentRound: 1,
    secondsRemaining: warmupDuration > 0 ? warmupDuration : intervals.length > 0 ? intervals[0].duration : 0,
    totalElapsed: 0,
    isRunning: false,
    isPaused: false,
  });

  // Sync state to ref
  useEffect(() => {
    stateRef.current = {
      phase,
      currentIntervalIndex,
      currentRound,
      secondsRemaining,
      totalElapsed,
      isRunning,
      isPaused,
    };
  }, [phase, currentIntervalIndex, currentRound, secondsRemaining, totalElapsed, isRunning, isPaused]);

  const speak = useCallback((text: string) => {
    Speech.speak(text, { language: 'de-DE', rate: 1.0 });
  }, []);

  const recordResult = useCallback((phaseName: TimerPhase, name: string, color: string, targetDuration: number, round: number) => {
    const now = Date.now();
    const actualDuration = (now - intervalStartTimeRef.current) / 1000;
    const allPoints = getAllGpsPoints();
    const gpsPoints = allPoints.slice(intervalGpsStartIdxRef.current);

    resultsRef.current.push({
      name,
      color,
      targetDuration,
      actualDuration: Math.round(actualDuration),
      gpsPoints: [...gpsPoints],
      round,
      phase: phaseName,
    });
  }, [getAllGpsPoints]);

  const resetGpsMarker = useCallback(() => {
    intervalStartTimeRef.current = Date.now();
    intervalGpsStartIdxRef.current = getAllGpsPoints().length;
  }, [getAllGpsPoints]);

  const finishTraining = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPhase('done');
    setIsRunning(false);
    speak('Training beendet. Gute Arbeit!');
    onComplete(resultsRef.current);
  }, [onComplete, speak]);

  const moveToNextStep = useCallback(() => {
    const state = stateRef.current;

    if (state.phase === 'warmup') {
      // Record warmup result
      recordResult('warmup', 'Aufwärmen', 'green', warmupDuration, 0);

      // Move to first interval
      if (intervals.length > 0) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setPhase('interval');
        setCurrentIntervalIndex(0);
        setSecondsRemaining(intervals[0].duration);
        stateRef.current.phase = 'interval';
        stateRef.current.currentIntervalIndex = 0;
        stateRef.current.secondsRemaining = intervals[0].duration;
        resetGpsMarker();
        speak(`${intervals[0].name} — ${intervals[0].duration} Sekunden`);
      } else if (cooldownDuration > 0) {
        setPhase('cooldown');
        setSecondsRemaining(cooldownDuration);
        stateRef.current.phase = 'cooldown';
        stateRef.current.secondsRemaining = cooldownDuration;
        resetGpsMarker();
        speak(`Auslaufen — ${cooldownDuration} Sekunden`);
      } else {
        finishTraining();
      }
      return;
    }

    if (state.phase === 'interval') {
      const interval = intervals[state.currentIntervalIndex];
      if (interval) {
        recordResult('interval', interval.name, interval.color, interval.duration, state.currentRound);
      }

      let nextIdx = state.currentIntervalIndex + 1;
      let nextRound = state.currentRound;

      if (nextIdx >= intervals.length) {
        // End of round
        if (nextRound >= rounds) {
          // All rounds complete → cooldown or finish
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          if (cooldownDuration > 0) {
            setPhase('cooldown');
            setSecondsRemaining(cooldownDuration);
            stateRef.current.phase = 'cooldown';
            stateRef.current.secondsRemaining = cooldownDuration;
            resetGpsMarker();
            speak(`Auslaufen — ${cooldownDuration} Sekunden`);
          } else {
            finishTraining();
          }
          return;
        }
        // Next round
        nextIdx = 0;
        nextRound++;
        setCurrentRound(nextRound);
        stateRef.current.currentRound = nextRound;
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const nextInterval = intervals[nextIdx];
      setCurrentIntervalIndex(nextIdx);
      setSecondsRemaining(nextInterval.duration);
      stateRef.current.currentIntervalIndex = nextIdx;
      stateRef.current.secondsRemaining = nextInterval.duration;
      resetGpsMarker();
      speak(`${nextInterval.name} — ${nextInterval.duration} Sekunden`);
      return;
    }

    if (state.phase === 'cooldown') {
      recordResult('cooldown', 'Auslaufen', 'blue', cooldownDuration, 0);
      finishTraining();
    }
  }, [intervals, rounds, warmupDuration, cooldownDuration, recordResult, resetGpsMarker, finishTraining, speak]);

  const tick = useCallback(() => {
    const state = stateRef.current;
    if (state.isPaused) return;

    const newRemaining = state.secondsRemaining - 1;
    const newTotal = state.totalElapsed + 1;

    setSecondsRemaining(newRemaining);
    setTotalElapsed(newTotal);
    stateRef.current.secondsRemaining = newRemaining;
    stateRef.current.totalElapsed = newTotal;

    // 5-second warning
    if (newRemaining === 5) {
      speak('Noch 5 Sekunden');
    }

    // Phase/interval complete
    if (newRemaining <= 0) {
      moveToNextStep();
    }
  }, [moveToNextStep, speak]);

  const start = useCallback(() => {
    resultsRef.current = [];
    const startPhase: TimerPhase = warmupDuration > 0 ? 'warmup' : 'interval';
    const startDuration = warmupDuration > 0
      ? warmupDuration
      : intervals.length > 0 ? intervals[0].duration : 0;

    setPhase(startPhase);
    setCurrentIntervalIndex(0);
    setCurrentRound(1);
    setSecondsRemaining(startDuration);
    setTotalElapsed(0);
    setIsRunning(true);
    setIsPaused(false);

    stateRef.current = {
      phase: startPhase,
      currentIntervalIndex: 0,
      currentRound: 1,
      secondsRemaining: startDuration,
      totalElapsed: 0,
      isRunning: true,
      isPaused: false,
    };

    intervalStartTimeRef.current = Date.now();
    intervalGpsStartIdxRef.current = 0;

    // Announce first phase
    if (warmupDuration > 0) {
      speak(`Aufwärmen — ${warmupDuration} Sekunden`);
    } else if (intervals.length > 0) {
      speak(`${intervals[0].name} — ${intervals[0].duration} Sekunden`);
    }

    timerRef.current = setInterval(tick, 1000);
  }, [intervals, warmupDuration, speak, tick]);

  const pause = useCallback(() => {
    setIsPaused(true);
    stateRef.current.isPaused = true;
  }, []);

  const resume = useCallback(() => {
    setIsPaused(false);
    stateRef.current.isPaused = false;
  }, []);

  const abort = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    // Record current partial interval
    const state = stateRef.current;
    if (state.phase === 'warmup') {
      recordResult('warmup', 'Aufwärmen', 'green', warmupDuration, 0);
    } else if (state.phase === 'interval') {
      const interval = intervals[state.currentIntervalIndex];
      if (interval) {
        recordResult('interval', interval.name, interval.color, interval.duration, state.currentRound);
      }
    } else if (state.phase === 'cooldown') {
      recordResult('cooldown', 'Auslaufen', 'blue', cooldownDuration, 0);
    }
    setIsRunning(false);
    setIsPaused(false);
    onComplete(resultsRef.current);
  }, [onComplete, recordResult, intervals, warmupDuration, cooldownDuration]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Derive current display values
  let currentInterval: IntervalConfig | null = null;
  let phaseName = '';
  let currentDuration = 0;

  if (phase === 'warmup') {
    phaseName = 'Aufwärmen';
    currentDuration = warmupDuration;
  } else if (phase === 'interval') {
    currentInterval = intervals[currentIntervalIndex] || null;
    phaseName = currentInterval?.name || '';
    currentDuration = currentInterval?.duration || 0;
  } else if (phase === 'cooldown') {
    phaseName = 'Auslaufen';
    currentDuration = cooldownDuration;
  }

  // Next interval logic
  let nextInterval: IntervalConfig | null = null;
  if (phase === 'warmup') {
    nextInterval = intervals.length > 0 ? intervals[0] : null;
  } else if (phase === 'interval') {
    const nextIdx = currentIntervalIndex + 1;
    if (nextIdx < intervals.length) {
      nextInterval = intervals[nextIdx];
    } else if (currentRound < rounds) {
      nextInterval = intervals[0]; // next round
    }
    // else nextInterval stays null → cooldown or end
  }

  const progress = currentDuration > 0
    ? 1 - secondsRemaining / currentDuration
    : 0;

  return {
    phase,
    currentIntervalIndex,
    currentRound,
    secondsRemaining,
    totalElapsed,
    isRunning,
    isPaused,
    currentInterval,
    nextInterval,
    phaseName,
    start,
    pause,
    resume,
    abort,
    progress,
  };
}
