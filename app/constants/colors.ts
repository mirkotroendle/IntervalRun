// Color palette for IntervalRun app — light theme (redesign)

export const Colors = {
  // Base
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceLight: '#F5F5F5',
  card: '#F8F8F8',

  // Text
  textPrimary: '#111111',
  textSecondary: '#666666',
  textMuted: '#999999',

  // Accent
  accent: '#E53935',
  accentDim: '#C62828',

  // Interval difficulty colors
  intervalHard: '#E53935',
  intervalMedium: '#FF9800',
  intervalEasy: '#43A047',
  intervalPause: '#5C6BC0',

  // Semantic
  success: '#43A047',
  warning: '#FF9800',
  danger: '#E53935',

  // Buttons
  buttonPrimary: '#111111',
  buttonPrimaryText: '#FFFFFF',
  buttonSecondary: '#F5F5F5',
  buttonSecondaryText: '#111111',
  buttonDanger: '#E53935',
  buttonDangerText: '#FFFFFF',

  // Progress bar
  progressTrack: '#E0E0E0',
  progressFill: '#E53935',

  // Borders
  border: '#E0E0E0',
  borderLight: '#EEEEEE',

  // GPS
  gpsActive: '#43A047',
  gpsInactive: '#E53935',
} as const;

// Map color tag names to actual colors
export const intervalColorMap: Record<string, string> = {
  red: Colors.intervalHard,
  orange: Colors.intervalMedium,
  green: Colors.intervalEasy,
  blue: Colors.intervalPause,
  // Keep backward compat
  yellow: Colors.intervalMedium,
};

// Background tint colors (semi-transparent for overlay during run)
export const intervalTintMap: Record<string, string> = {
  red: 'rgba(229, 57, 53, 0.08)',
  orange: 'rgba(255, 152, 0, 0.08)',
  green: 'rgba(67, 160, 71, 0.08)',
  blue: 'rgba(92, 107, 188, 0.08)',
  yellow: 'rgba(255, 152, 0, 0.08)',
};

// Intensity labels derived from color
export const intensityLabelMap: Record<string, string> = {
  red: 'HART',
  orange: 'MITTEL',
  green: 'LEICHT',
  blue: 'PAUSE',
  yellow: 'MITTEL',
};

export type IntervalColorTag = 'red' | 'orange' | 'green' | 'blue';
