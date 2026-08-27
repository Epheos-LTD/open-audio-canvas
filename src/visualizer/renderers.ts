/**
 * 60fps Canvas Audio Visualizer Renderers
 */

import { VisualizerTheme } from '../types';

export const DEFAULT_THEME: VisualizerTheme = {
  background: '#0b0f19',
  primary: '#06b6d4',   // Cyan
  secondary: '#d946ef', // Fuchsia
  accent: '#f43f5e',    // Rose
  peakColor: '#f43f5e',
};

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  freqData: Uint8Array;
  timeData: Uint8Array;
  peaks: number[];
  theme?: Partial<VisualizerTheme>;
}

/**
 * 1. Equalizer Frequency Bars with Falling Peak Caps
 */
export function drawBars(renderCtx: RenderContext): void {
  const { ctx, width, height, freqData, peaks, theme = DEFAULT_THEME } = renderCtx;
  const barCount = Math.min(64, freqData.length);
  const barWidth = width / barCount;
  const gap = Math.max(1, barWidth * 0.15);

  for (let i = 0; i < barCount; i++) {
    const rawVal = freqData[i] || 0;
    const barHeight = (rawVal / 255) * height * 0.85;

    // Peak smoothing
    if (peaks[i] === undefined || barHeight > peaks[i]) {
      peaks[i] = barHeight;
    } else {
      peaks[i] = Math.max(0, peaks[i] - 1.8);
    }

    const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
    gradient.addColorStop(0, theme.primary || '#06b6d4');
    gradient.addColorStop(0.6, theme.secondary || '#d946ef');
    gradient.addColorStop(1, theme.accent || '#f43f5e');

    ctx.fillStyle = gradient;
    ctx.fillRect(i * barWidth, height - barHeight, barWidth - gap, barHeight);

    // Peak cap
    if (peaks[i] > 2) {
      ctx.fillStyle = theme.peakColor || '#f43f5e';
      ctx.fillRect(i * barWidth, height - peaks[i] - 3, barWidth - gap, 2);
    }
  }
}

/**
 * 2. Quantized Retro LED Blocks
 */
export function drawBlocks(renderCtx: RenderContext): void {
  const { ctx, width, height, freqData, theme = DEFAULT_THEME } = renderCtx;
  const barCount = Math.min(48, freqData.length);
  const barWidth = width / barCount;
  const gap = Math.max(2, barWidth * 0.15);
  const totalBlocks = 18;
  const blockHeight = (height * 0.85) / totalBlocks;
  const blockGap = 2;

  for (let i = 0; i < barCount; i++) {
    const rawVal = freqData[i] || 0;
    const activeBlocks = Math.round((rawVal / 255) * totalBlocks);

    for (let b = 0; b < activeBlocks; b++) {
      const blockY = height - (b + 1) * blockHeight;
      if (b < totalBlocks * 0.6) {
        ctx.fillStyle = theme.primary || '#06b6d4';
      } else if (b < totalBlocks * 0.85) {
        ctx.fillStyle = theme.secondary || '#d946ef';
      } else {
        ctx.fillStyle = theme.accent || '#f43f5e';
      }

      ctx.fillRect(i * barWidth + gap / 2, blockY + blockGap / 2, barWidth - gap, blockHeight - blockGap);
    }
  }
}

/**
 * 3. Pulsing Radial Aura Glow Circle
 */
export function drawCircle(renderCtx: RenderContext): void {
  const { ctx, width, height, timeData, freqData, theme = DEFAULT_THEME } = renderCtx;
  const centerX = width / 2;
  const centerY = height / 2;
  const baseRadius = Math.min(width, height) * 0.22;

  // Compute average energy
  let avgEnergy = 0;
  for (let i = 0; i < freqData.length; i++) avgEnergy += freqData[i];
  avgEnergy = avgEnergy / freqData.length / 255;

  // Radial Aura Glow
  const auraGlow = ctx.createRadialGradient(
    centerX, centerY, baseRadius * 0.5,
    centerX, centerY, baseRadius * (1.2 + avgEnergy * 0.6)
  );
  auraGlow.addColorStop(0, theme.primary ? `${theme.primary}66` : 'rgba(6, 182, 212, 0.4)');
  auraGlow.addColorStop(0.6, theme.secondary ? `${theme.secondary}33` : 'rgba(217, 70, 239, 0.2)');
  auraGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = auraGlow;
  ctx.beginPath();
  ctx.arc(centerX, centerY, baseRadius * 1.8, 0, 2 * Math.PI);
  ctx.fill();

  // Circular Waveform Line
  ctx.strokeStyle = theme.secondary || '#d946ef';
  ctx.lineWidth = 3;
  ctx.shadowBlur = 12;
  ctx.shadowColor = theme.secondary || '#d946ef';

  ctx.beginPath();
  const points = Math.min(128, timeData.length);
  for (let i = 0; i < points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const offset = ((timeData[i] - 128) / 128) * (baseRadius * 0.65);
    const r = baseRadius + offset;
    const x = centerX + Math.cos(angle) * r;
    const y = centerY + Math.sin(angle) * r;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.shadowBlur = 0;
}

/**
 * 4. Circular Kaleidoscope Radial Bars
 */
export function drawRadialBars(renderCtx: RenderContext): void {
  const { ctx, width, height, freqData, theme = DEFAULT_THEME } = renderCtx;
  const centerX = width / 2;
  const centerY = height / 2;
  const baseRadius = Math.min(width, height) * 0.2;
  const barCount = 48;

  for (let i = 0; i < barCount; i++) {
    const angle = (i / barCount) * Math.PI * 2;
    const rawVal = freqData[i] || 0;
    const barLength = (rawVal / 255) * (Math.min(width, height) * 0.25);

    const x1 = centerX + Math.cos(angle) * baseRadius;
    const y1 = centerY + Math.sin(angle) * baseRadius;
    const x2 = centerX + Math.cos(angle) * (baseRadius + barLength);
    const y2 = centerY + Math.sin(angle) * (baseRadius + barLength);

    ctx.strokeStyle = i % 2 === 0 ? theme.primary || '#06b6d4' : theme.secondary || '#d946ef';
    ctx.lineWidth = Math.max(2, (2 * Math.PI * baseRadius) / barCount * 0.6);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
}

/**
 * 5. Smooth Time-Domain Waveform
 */
export function drawWave(renderCtx: RenderContext): void {
  const { ctx, width, height, timeData, theme = DEFAULT_THEME } = renderCtx;
  ctx.strokeStyle = theme.primary || '#06b6d4';
  ctx.lineWidth = 3;
  ctx.shadowBlur = 10;
  ctx.shadowColor = theme.primary || '#06b6d4';

  ctx.beginPath();
  const sliceWidth = width / (timeData.length - 1);
  for (let i = 0; i < timeData.length; i++) {
    const v = timeData[i] / 128.0;
    const y = (v * height) / 2;
    const x = i * sliceWidth;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
}

/**
 * 6. Lissajous Real-Time Oscilloscope Beam
 */
export function drawOscilloscope(renderCtx: RenderContext): void {
  const { ctx, width, height, timeData, theme = DEFAULT_THEME } = renderCtx;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.4;

  ctx.strokeStyle = theme.accent || '#f43f5e';
  ctx.lineWidth = 2.5;
  ctx.shadowBlur = 15;
  ctx.shadowColor = theme.accent || '#f43f5e';

  ctx.beginPath();
  const halfLen = Math.floor(timeData.length / 2);
  for (let i = 0; i < halfLen; i++) {
    const xNorm = (timeData[i] - 128) / 128;
    const yNorm = (timeData[i + halfLen] - 128) / 128;

    const x = centerX + xNorm * radius;
    const y = centerY + yNorm * radius;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
}
