/**
 * Types and Interfaces for @epheos/audio-canvas
 */

export type OscillatorWaveform = 'sine' | 'square' | 'sawtooth' | 'triangle' | 'noise';

export type VisualizerMode =
  | 'bars'
  | 'blocks'
  | 'circle'
  | 'radial-bars'
  | 'wave'
  | 'oscilloscope';

export interface ADSREnvelope {
  attack: number;  // seconds (e.g. 0.05)
  decay: number;   // seconds (e.g. 0.1)
  sustain: number; // gain multiplier between 0 and 1 (e.g. 0.7)
  release: number; // seconds (e.g. 0.3)
}

export interface NoteDefinition {
  note: string;
  freq: number;
  type: 'white' | 'black';
}

export type NoiseCategory = 'quiet' | 'normal' | 'loud' | 'very-loud' | 'hazardous';

export interface DecibelClassification {
  decibels: number;
  category: NoiseCategory;
  label: string;
  color: string;
  description: string;
}

export interface VisualizerTheme {
  background: string;
  primary: string;
  secondary: string;
  accent: string;
  peakColor: string;
}
