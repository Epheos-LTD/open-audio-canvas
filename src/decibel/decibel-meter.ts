/**
 * Decibel Meter & Sound Pressure Level (SPL) Analyzer
 */

import { DecibelClassification, NoiseCategory } from '../types';

export const NOISE_CATEGORIES: Record<NoiseCategory, { min: number; max: number; label: string; color: string; description: string }> = {
  quiet: {
    min: 0,
    max: 40,
    label: 'Quiet',
    color: '#22c55e', // Green
    description: 'Whisper, quiet library, or peaceful bedroom.',
  },
  normal: {
    min: 41,
    max: 70,
    label: 'Normal',
    color: '#3b82f6', // Blue
    description: 'Normal conversation, background music, or office.',
  },
  loud: {
    min: 71,
    max: 90,
    label: 'Loud',
    color: '#f97316', // Orange
    description: 'Heavy traffic, busy restaurant, or vacuum cleaner.',
  },
  'very-loud': {
    min: 91,
    max: 110,
    label: 'Very Loud',
    color: '#ef4444', // Red
    description: 'Rock concert, power lawnmower, or motorcycle. Hearing protection recommended.',
  },
  hazardous: {
    min: 111,
    max: 140,
    label: 'Hazardous',
    color: '#a855f7', // Purple
    description: 'Jet takeoff or siren. Immediate risk of hearing damage without protection.',
  },
};

/**
 * Calculate Root Mean Square (RMS) of audio time-domain data
 */
export function calculateRMS(timeData: Uint8Array | Float32Array): number {
  if (timeData.length === 0) return 0;

  let sum = 0;
  if (timeData instanceof Uint8Array) {
    for (let i = 0; i < timeData.length; i++) {
      const amplitude = (timeData[i] - 128) / 128;
      sum += amplitude * amplitude;
    }
  } else {
    for (let i = 0; i < timeData.length; i++) {
      const amplitude = timeData[i];
      sum += amplitude * amplitude;
    }
  }

  return Math.sqrt(sum / timeData.length);
}

/**
 * Convert time-domain data to Decibels (dB SPL)
 * @param timeData Uint8Array or Float32Array from AnalyserNode
 * @param calibrationOffset Calibration adjustment in dB (default: 0)
 * @param referenceLevel Reference sound pressure level (default: 0.00002)
 */
export function calculateDecibels(
  timeData: Uint8Array | Float32Array,
  calibrationOffset = 0,
  referenceLevel = 0.00002
): number {
  const rms = calculateRMS(timeData);
  if (rms <= 0.000001) return 0;

  let decibels = 20 * Math.log10(rms / referenceLevel);
  decibels = Math.max(0, Math.min(140, decibels + calibrationOffset));

  return Math.round(decibels);
}

/**
 * Classify a decibel level into standardized noise exposure categories
 */
export function classifyNoiseLevel(decibels: number): DecibelClassification {
  const clampedDb = Math.max(0, Math.min(140, decibels));

  let matchedCategory: NoiseCategory = 'quiet';
  if (clampedDb <= 40) matchedCategory = 'quiet';
  else if (clampedDb <= 70) matchedCategory = 'normal';
  else if (clampedDb <= 90) matchedCategory = 'loud';
  else if (clampedDb <= 110) matchedCategory = 'very-loud';
  else matchedCategory = 'hazardous';

  const info = NOISE_CATEGORIES[matchedCategory];

  return {
    decibels: clampedDb,
    category: matchedCategory,
    label: info.label,
    color: info.color,
    description: info.description,
  };
}
