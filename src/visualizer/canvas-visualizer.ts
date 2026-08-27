/**
 * Canvas Audio Visualizer Controller
 */

import { VisualizerMode, VisualizerTheme } from '../types';
import {
  drawBars,
  drawBlocks,
  drawCircle,
  drawRadialBars,
  drawWave,
  drawOscilloscope,
  DEFAULT_THEME,
} from './renderers';

export interface CanvasVisualizerOptions {
  canvas: HTMLCanvasElement;
  analyser: AnalyserNode;
  mode?: VisualizerMode;
  theme?: Partial<VisualizerTheme>;
  fftSize?: number;
}

export class CanvasAudioVisualizer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private analyser: AnalyserNode;
  private mode: VisualizerMode;
  private theme: VisualizerTheme;
  private isRunning = false;
  private animFrameId: number | null = null;
  private peaks: number[] = [];
  private freqData: Uint8Array;
  private timeData: Uint8Array;

  constructor(options: CanvasVisualizerOptions) {
    this.canvas = options.canvas;
    const context = this.canvas.getContext('2d');
    if (!context) {
      throw new Error('Failed to get 2D context from canvas');
    }
    this.ctx = context;
    this.analyser = options.analyser;
    this.mode = options.mode || 'bars';
    this.theme = { ...DEFAULT_THEME, ...options.theme };

    if (options.fftSize) {
      this.analyser.fftSize = options.fftSize;
    }

    const bufferLen = this.analyser.frequencyBinCount;
    this.freqData = new Uint8Array(bufferLen);
    this.timeData = new Uint8Array(this.analyser.fftSize);

    this.handleResize();
  }

  public setMode(mode: VisualizerMode): void {
    this.mode = mode;
  }

  public setTheme(theme: Partial<VisualizerTheme>): void {
    this.theme = { ...this.theme, ...theme };
  }

  public handleResize(): void {
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const rect = this.canvas.getBoundingClientRect();
    const width = rect.width || this.canvas.width;
    const height = rect.height || this.canvas.height;

    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.ctx.resetTransform();
    this.ctx.scale(dpr, dpr);
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.renderLoop();
  }

  public stop(): void {
    this.isRunning = false;
    if (this.animFrameId !== null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  private renderLoop = (): void => {
    if (!this.isRunning) return;

    this.analyser.getByteFrequencyData(this.freqData as unknown as Uint8Array<ArrayBuffer>);
    this.analyser.getByteTimeDomainData(this.timeData as unknown as Uint8Array<ArrayBuffer>);

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const width = this.canvas.width / dpr;
    const height = this.canvas.height / dpr;

    // Clear background
    this.ctx.fillStyle = this.theme.background;
    this.ctx.fillRect(0, 0, width, height);

    const renderCtx = {
      ctx: this.ctx,
      width,
      height,
      freqData: this.freqData,
      timeData: this.timeData,
      peaks: this.peaks,
      theme: this.theme,
    };

    switch (this.mode) {
      case 'bars':
        drawBars(renderCtx);
        break;
      case 'blocks':
        drawBlocks(renderCtx);
        break;
      case 'circle':
        drawCircle(renderCtx);
        break;
      case 'radial-bars':
        drawRadialBars(renderCtx);
        break;
      case 'wave':
        drawWave(renderCtx);
        break;
      case 'oscilloscope':
        drawOscilloscope(renderCtx);
        break;
    }

    if (typeof requestAnimationFrame !== 'undefined') {
      this.animFrameId = requestAnimationFrame(this.renderLoop);
    }
  };

  public destroy(): void {
    this.stop();
  }
}
