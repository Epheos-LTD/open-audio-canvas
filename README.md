# 🔊 @epheos/audio-canvas

[![npm version](https://img.shields.io/npm/v/@epheos/audio-canvas.svg)](https://www.npmjs.com/package/@epheos/audio-canvas)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)

Zero-dependency Web Audio Synthesizer, 60fps Canvas Visualizers, and Decibel (dB SPL) Meter in TypeScript. Extracted from the production codebase of [epheos.com](https://epheos.com).

---

## ✨ Features

- 🎹 **Web Audio Synthesizer**:
  - Polyphonic tone generator with Sine, Square, Sawtooth, Triangle, and White Noise oscillators.
  - ADSR envelope shaping (*Attack, Decay, Sustain, Release*).
  - 12-TET musical note frequency lookup table ($C3$ through $B5$) and MIDI conversion.
- 📊 **6 Real-Time 60fps Canvas Visualizer Modes**:
  1. `bars`: Frequency spectrum equalizer bars with decaying peak caps.
  2. `blocks`: Quantized retro LED blocks with 3-tier color thresholds.
  3. `circle`: Pulsing radial aura glow with dynamic wave boundary.
  4. `radial-bars`: Circular kaleidoscope frequency spectrum.
  5. `wave`: Time-domain smooth audio waveform with glow.
  6. `oscilloscope`: Real-time Lissajous XY oscilloscope beam.
- 🎚️ **Decibel Meter & SPL Analyzer**:
  - Calibrated RMS sound pressure level calculation from AnalyserNode PCM buffers.
  - Standardized noise category classifier (*Quiet, Normal, Loud, Very Loud, Hazardous*).

---

## 📦 Installation

```bash
npm install @epheos/audio-canvas
# or
pnpm add @epheos/audio-canvas
# or
yarn add @epheos/audio-canvas
```

---

## 🚀 Quick Start

### 1. Playing Synths with ADSR Envelope

```typescript
import { WebAudioSynthesizer } from '@epheos/audio-canvas';

const synth = new WebAudioSynthesizer();
synth.setWaveform('sawtooth');
synth.setEnvelope({ attack: 0.05, decay: 0.1, sustain: 0.8, release: 0.4 });

// Play C4 note
synth.playNote('C4');

// Stop after 1 second
setTimeout(() => {
  synth.stopNote('C4');
}, 1000);
```

### 2. High-Performance Canvas Audio Visualizer

```typescript
import { CanvasAudioVisualizer } from '@epheos/audio-canvas';

const canvas = document.getElementById('my-canvas') as HTMLCanvasElement;
const audioContext = new AudioContext();
const analyser = audioContext.createAnalyser();

// Connect your audio source (mic or media element) to analyser
// source.connect(analyser);

const visualizer = new CanvasAudioVisualizer({
  canvas,
  analyser,
  mode: 'bars', // 'bars' | 'blocks' | 'circle' | 'radial-bars' | 'wave' | 'oscilloscope'
});

visualizer.start();

// Change mode dynamically
visualizer.setMode('circle');
```

### 3. Measuring Decibels & Classifying Noise Exposure

```typescript
import { calculateDecibels, classifyNoiseLevel } from '@epheos/audio-canvas';

const buffer = new Uint8Array(analyser.fftSize);
analyser.getByteTimeDomainData(buffer);

const db = calculateDecibels(buffer);
const exposure = classifyNoiseLevel(db);

console.log(`${db} dB - ${exposure.label}: ${exposure.description}`);
```

---

## 🧪 Testing

```bash
npm test
```

---

## 📄 License

MIT © [Epheos](https://epheos.com)
