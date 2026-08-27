import { describe, it, expect } from 'vitest';
import {
  midiToFrequency,
  frequencyToMidi,
  NOTE_FREQUENCIES,
  calculateRMS,
  calculateDecibels,
  classifyNoiseLevel,
  DEFAULT_ADSR,
  DEFAULT_THEME,
} from '../src/index';

describe('Synthesizer & Frequency Math', () => {
  it('converts MIDI note numbers to frequencies correctly', () => {
    expect(Math.round(midiToFrequency(69))).toBe(440); // A4
    expect(Math.round(midiToFrequency(60))).toBe(262); // C4
    expect(Math.round(midiToFrequency(57))).toBe(220); // A3
  });

  it('converts frequencies back to MIDI note numbers', () => {
    expect(frequencyToMidi(440)).toBe(69);
    expect(frequencyToMidi(261.63)).toBe(60);
    expect(frequencyToMidi(220)).toBe(57);
  });

  it('contains valid note frequency mappings', () => {
    expect(NOTE_FREQUENCIES['A4'].freq).toBe(440.0);
    expect(NOTE_FREQUENCIES['C4'].freq).toBeCloseTo(261.63, 1);
    expect(NOTE_FREQUENCIES['C4'].type).toBe('white');
    expect(NOTE_FREQUENCIES['C#4'].type).toBe('black');
  });

  it('has reasonable default ADSR envelope settings', () => {
    expect(DEFAULT_ADSR.attack).toBeGreaterThan(0);
    expect(DEFAULT_ADSR.sustain).toBeLessThanOrEqual(1);
    expect(DEFAULT_ADSR.release).toBeGreaterThan(0);
  });
});

describe('Decibel & Audio Analysis', () => {
  it('computes RMS for silent signals', () => {
    const silent = new Uint8Array(128).fill(128); // 128 is center in Uint8 time-domain
    expect(calculateRMS(silent)).toBe(0);
  });

  it('computes RMS for full amplitude signals', () => {
    const loud = new Uint8Array(128).fill(255);
    expect(calculateRMS(loud)).toBeCloseTo(0.99, 1);
  });

  it('calculates decibels and matches expected thresholds', () => {
    const silent = new Uint8Array(128).fill(128);
    expect(calculateDecibels(silent)).toBe(0);

    const moderate = new Uint8Array(128);
    for (let i = 0; i < 128; i++) {
      moderate[i] = i % 2 === 0 ? 150 : 106;
    }
    const db = calculateDecibels(moderate);
    expect(db).toBeGreaterThan(50);
    expect(db).toBeLessThan(120);
  });

  it('classifies noise exposure levels accurately', () => {
    expect(classifyNoiseLevel(30).category).toBe('quiet');
    expect(classifyNoiseLevel(55).category).toBe('normal');
    expect(classifyNoiseLevel(80).category).toBe('loud');
    expect(classifyNoiseLevel(100).category).toBe('very-loud');
    expect(classifyNoiseLevel(125).category).toBe('hazardous');
  });
});

describe('Visualizer Defaults & Theme', () => {
  it('exports default visualizer themes', () => {
    expect(DEFAULT_THEME.background).toBe('#0b0f19');
    expect(DEFAULT_THEME.primary).toBe('#06b6d4');
    expect(DEFAULT_THEME.secondary).toBe('#d946ef');
  });
});
