/**
 * Web Audio Tone Synthesizer & ADSR Envelope Engine
 */

import { OscillatorWaveform, ADSREnvelope, NoteDefinition } from '../types';

export const NOTE_FREQUENCIES: Record<string, NoteDefinition> = {
  C3: { note: 'C3', freq: 130.81, type: 'white' },
  'C#3': { note: 'C#3', freq: 138.59, type: 'black' },
  D3: { note: 'D3', freq: 146.83, type: 'white' },
  'D#3': { note: 'D#3', freq: 155.56, type: 'black' },
  E3: { note: 'E3', freq: 164.81, type: 'white' },
  F3: { note: 'F3', freq: 174.61, type: 'white' },
  'F#3': { note: 'F#3', freq: 185.0, type: 'black' },
  G3: { note: 'G3', freq: 196.0, type: 'white' },
  'G#3': { note: 'G#3', freq: 207.65, type: 'black' },
  A3: { note: 'A3', freq: 220.0, type: 'white' },
  'A#3': { note: 'A#3', freq: 233.08, type: 'black' },
  B3: { note: 'B3', freq: 246.94, type: 'white' },

  C4: { note: 'C4', freq: 261.63, type: 'white' },
  'C#4': { note: 'C#4', freq: 277.18, type: 'black' },
  D4: { note: 'D4', freq: 293.66, type: 'white' },
  'D#4': { note: 'D#4', freq: 311.13, type: 'black' },
  E4: { note: 'E4', freq: 329.63, type: 'white' },
  F4: { note: 'F4', freq: 349.23, type: 'white' },
  'F#4': { note: 'F#4', freq: 369.99, type: 'black' },
  G4: { note: 'G4', freq: 392.0, type: 'white' },
  'G#4': { note: 'G#4', freq: 415.3, type: 'black' },
  A4: { note: 'A4', freq: 440.0, type: 'white' },
  'A#4': { note: 'A#4', freq: 466.16, type: 'black' },
  B4: { note: 'B4', freq: 493.88, type: 'white' },

  C5: { note: 'C5', freq: 523.25, type: 'white' },
  'C#5': { note: 'C#5', freq: 554.37, type: 'black' },
  D5: { note: 'D5', freq: 587.33, type: 'white' },
  'D#5': { note: 'D#5', freq: 622.25, type: 'black' },
  E5: { note: 'E5', freq: 659.25, type: 'white' },
  F5: { note: 'F5', freq: 698.46, type: 'white' },
  'F#5': { note: 'F#5', freq: 739.99, type: 'black' },
  G5: { note: 'G5', freq: 783.99, type: 'white' },
  'G#5': { note: 'G#5', freq: 830.61, type: 'black' },
  A5: { note: 'A5', freq: 880.0, type: 'white' },
  'A#5': { note: 'A#5', freq: 932.33, type: 'black' },
  B5: { note: 'B5', freq: 987.77, type: 'white' },
};

export const DEFAULT_ADSR: ADSREnvelope = {
  attack: 0.03,
  decay: 0.1,
  sustain: 0.7,
  release: 0.3,
};

/**
 * Convert standard MIDI note number (0-127) to frequency (Hz)
 */
export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Convert frequency (Hz) to closest MIDI note number
 */
export function frequencyToMidi(frequency: number): number {
  return Math.round(69 + 12 * Math.log2(frequency / 440));
}

/**
 * Generate White Noise AudioBuffer
 */
export function createNoiseBuffer(ctx: AudioContext, durationSeconds = 2): AudioBuffer {
  const bufferSize = ctx.sampleRate * durationSeconds;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export interface ActiveVoice {
  oscillator?: OscillatorNode;
  noiseSource?: AudioBufferSourceNode;
  gainNode: GainNode;
  startTime: number;
}

export class WebAudioSynthesizer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeVoices = new Map<string | number, ActiveVoice>();
  private envelope: ADSREnvelope = { ...DEFAULT_ADSR };
  private waveform: OscillatorWaveform = 'sine';

  constructor(customContext?: AudioContext) {
    if (typeof window !== 'undefined' || customContext) {
      this.ctx = customContext || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
  }

  public setWaveform(waveform: OscillatorWaveform) {
    this.waveform = waveform;
  }

  public setEnvelope(adsr: Partial<ADSREnvelope>) {
    this.envelope = { ...this.envelope, ...adsr };
  }

  public setMasterVolume(volume: number) {
    if (this.masterGain && this.ctx) {
      const clamped = Math.max(0, Math.min(1, volume));
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.05);
    }
  }

  public getContext(): AudioContext | null {
    return this.ctx;
  }

  public getMasterGain(): GainNode | null {
    return this.masterGain;
  }

  public playNote(noteOrFreq: string | number, voiceKey?: string | number): void {
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const freq = typeof noteOrFreq === 'number'
      ? noteOrFreq
      : NOTE_FREQUENCIES[noteOrFreq]?.freq || 440;

    const key = voiceKey ?? noteOrFreq;

    // Stop existing voice if playing
    this.stopNote(key);

    const now = this.ctx.currentTime;
    const voiceGain = this.ctx.createGain();
    voiceGain.gain.setValueAtTime(0, now);

    // Attack: ramp from 0 to 1
    voiceGain.gain.linearRampToValueAtTime(1, now + this.envelope.attack);
    // Decay: ramp from 1 to sustain
    voiceGain.gain.linearRampToValueAtTime(
      this.envelope.sustain,
      now + this.envelope.attack + this.envelope.decay
    );

    voiceGain.connect(this.masterGain);

    if (this.waveform === 'noise') {
      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = createNoiseBuffer(this.ctx);
      noiseSource.loop = true;
      noiseSource.connect(voiceGain);
      noiseSource.start(now);
      this.activeVoices.set(key, { noiseSource, gainNode: voiceGain, startTime: now });
    } else {
      const osc = this.ctx.createOscillator();
      osc.type = this.waveform;
      osc.frequency.setValueAtTime(freq, now);
      osc.connect(voiceGain);
      osc.start(now);
      this.activeVoices.set(key, { oscillator: osc, gainNode: voiceGain, startTime: now });
    }
  }

  public stopNote(voiceKey: string | number): void {
    if (!this.ctx) return;
    const voice = this.activeVoices.get(voiceKey);
    if (!voice) return;

    const now = this.ctx.currentTime;
    const releaseTime = this.envelope.release;

    voice.gainNode.gain.cancelScheduledValues(now);
    voice.gainNode.gain.setValueAtTime(voice.gainNode.gain.value, now);
    voice.gainNode.gain.linearRampToValueAtTime(0, now + releaseTime);

    setTimeout(() => {
      voice.oscillator?.stop();
      voice.oscillator?.disconnect();
      voice.noiseSource?.stop();
      voice.noiseSource?.disconnect();
      voice.gainNode.disconnect();
    }, releaseTime * 1000 + 50);

    this.activeVoices.delete(voiceKey);
  }

  public stopAllNotes(): void {
    const keys = Array.from(this.activeVoices.keys());
    for (const key of keys) {
      this.stopNote(key);
    }
  }
}
