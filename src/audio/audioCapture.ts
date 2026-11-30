import type { AudioQuality } from '../types/models';
import {
  classifyAudioQuality,
  computeRmsAndClipping,
} from './featureExtractor';

export type AutoStopReason = 'silence' | 'max_duration';

export interface AudioCaptureCallbacks {
  onTooNoisy?: () => void;
  onAutoStop?: (reason: AutoStopReason) => void;
  onLevel?: (dbfs: number) => void;
}

export interface AudioCaptureResult {
  audioBlob: Blob | null;
  audioQuality: AudioQuality;
  baselineDb: number;
  ambientNoiseDb: number | null;
  maxClippingRatio: number;
  onsetLatencyMs: number | null;
  midPauseCount: number;
  durationMs: number;
}

interface WebkitAudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

const FFT_SIZE = 1024;
const SAMPLE_INTERVAL_MS = 50;
const BASELINE_WINDOW_MS = 500;
const NOISY_THRESHOLD_DB = -28;
const MID_PAUSE_THRESHOLD_MS = 1000;
const SILENCE_AUTO_STOP_MS = 6000;
const MAX_DURATION_MS = 15000;
const RECORDER_STOP_TIMEOUT_MS = 500;
const PREFERRED_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
] as const;

function computeMedian(values: readonly number[]): number {
  if (values.length === 0) {
    return -100;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

function pickRecorderMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') {
    return undefined;
  }
  if (typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  return PREFERRED_MIME_TYPES.find((mime) => MediaRecorder.isTypeSupported(mime));
}

/**
 * Coordinates microphone capture (`AnalyserNode` 50ms acoustic telemetry + side-by-side `MediaRecorder`)
 * with Android Chrome conflict safeguards and deterministic silence/duration auto-stop timers.
 */
export class AudioCaptureController {
  private callbacks: AudioCaptureCallbacks;
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private sampleBuffer: Float32Array<ArrayBuffer> | null = null;
  private sampleTimer: ReturnType<typeof setInterval> | null = null;

  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private recorderMimeType = '';
  private mediaRecorderDisabled = false;

  private startedAtMs = 0;
  private active = false;
  private stopping = false;
  private autoStopped = false;
  private tooNoisyEmitted = false;
  private baselineFinalized = false;
  private baselineSamples: number[] = [];
  private baselineDb = -100;
  private maxClippingRatio = 0;
  private onsetLatencyMs: number | null = null;
  private hasSpoken = false;
  private lastSpeechAtMs: number | null = null;
  private currentSilenceStartMs: number | null = null;
  private midPauseCount = 0;

  constructor(callbacks: AudioCaptureCallbacks = {}) {
    this.callbacks = callbacks;
  }

  /**
   * Requests microphone access, initializes 50ms acoustic feature sampling,
   * and starts side-by-side MediaRecorder when supported without conflict.
   */
  async start(overrideCallbacks?: AudioCaptureCallbacks): Promise<void> {
    if (overrideCallbacks) {
      this.callbacks = { ...this.callbacks, ...overrideCallbacks };
    }

    if (this.active) {
      await this.stop();
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      throw new Error('Microphone capture is not supported in this browser.');
    }

    this.resetMetrics();

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
      },
    });
    this.stream = stream;

    try {
      const AudioCtx =
        window.AudioContext ?? (window as WebkitAudioWindow).webkitAudioContext;
      if (!AudioCtx) {
        throw new Error('Web Audio API is not supported in this browser.');
      }

      const ctx = new AudioCtx();
      this.audioContext = ctx;
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        await ctx.resume().catch(() => {});
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      source.connect(analyser);

      this.sourceNode = source;
      this.analyser = analyser;
      this.sampleBuffer = new Float32Array(
        new ArrayBuffer(analyser.fftSize * Float32Array.BYTES_PER_ELEMENT),
      );
    } catch (err) {
      await this.cleanupResources();
      throw err;
    }

    this.startMediaRecorderSafely(stream);
    this.startedAtMs = Date.now();
    this.active = true;
    this.sampleTimer = setInterval(() => {
      this.sampleTick();
    }, SAMPLE_INTERVAL_MS);
  }

  /**
   * Android Chrome safeguard: immediately drops MediaRecorder so SpeechRecognition can keep running
   * without audio-capture contention; `stop()` will return `audioBlob: null`.
   */
  disableMediaRecorder(): void {
    this.mediaRecorderDisabled = true;
    this.recordedChunks = [];

    const recorder = this.mediaRecorder;
    this.mediaRecorder = null;
    if (!recorder) {
      return;
    }

    recorder.ondataavailable = null;
    recorder.onstop = null;
    recorder.onerror = null;

    try {
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    } catch {
      // Ignore stop errors while tearing down a conflicted MediaRecorder
    }
  }

  /**
   * Stops sampling, flushes MediaRecorder if active, stops all MediaStream tracks,
   * closes AudioContext, and returns acoustic quality and timing telemetry.
   */
  async stop(): Promise<AudioCaptureResult> {
    if (!this.active && !this.stream && !this.audioContext) {
      return {
        audioBlob: null,
        audioQuality: 'unavailable',
        baselineDb: this.baselineDb,
        ambientNoiseDb: null,
        maxClippingRatio: this.maxClippingRatio,
        onsetLatencyMs: this.onsetLatencyMs,
        midPauseCount: this.midPauseCount,
        durationMs: 0,
      };
    }

    if (this.stopping) {
      return this.buildResult(Date.now() - this.startedAtMs, null);
    }

    this.stopping = true;
    this.active = false;
    this.clearSamplingTimer();

    const durationMs = this.startedAtMs > 0 ? Math.max(0, Date.now() - this.startedAtMs) : 0;

    if (!this.baselineFinalized && this.baselineSamples.length > 0) {
      this.baselineFinalized = true;
      this.baselineDb = computeMedian(this.baselineSamples);
    }

    const audioBlob = await this.stopMediaRecorderSafely();
    await this.cleanupResources();
    this.stopping = false;

    return this.buildResult(durationMs, audioBlob);
  }

  private resetMetrics(): void {
    this.stopping = false;
    this.autoStopped = false;
    this.tooNoisyEmitted = false;
    this.baselineFinalized = false;
    this.baselineSamples = [];
    this.baselineDb = -100;
    this.maxClippingRatio = 0;
    this.onsetLatencyMs = null;
    this.hasSpoken = false;
    this.lastSpeechAtMs = null;
    this.currentSilenceStartMs = null;
    this.midPauseCount = 0;
    this.recordedChunks = [];
    this.recorderMimeType = '';
  }

  private startMediaRecorderSafely(stream: MediaStream): void {
    if (this.mediaRecorderDisabled || typeof MediaRecorder === 'undefined') {
      return;
    }

    try {
      const mimeType = pickRecorderMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      this.recorderMimeType = recorder.mimeType || mimeType || 'audio/webm';
      this.recordedChunks = [];

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };

      recorder.onerror = () => {
        this.disableMediaRecorder();
      };

      recorder.start(250);
      this.mediaRecorder = recorder;
    } catch {
      this.disableMediaRecorder();
    }
  }

  private async stopMediaRecorderSafely(): Promise<Blob | null> {
    if (this.mediaRecorderDisabled || !this.mediaRecorder) {
      return null;
    }

    const recorder = this.mediaRecorder;
    this.mediaRecorder = null;

    if (recorder.state !== 'inactive') {
      await new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) {
            return;
          }
          done = true;
          clearTimeout(timer);
          resolve();
        };

        const timer = setTimeout(finish, RECORDER_STOP_TIMEOUT_MS);
        recorder.onstop = finish;
        recorder.onerror = finish;

        try {
          recorder.stop();
        } catch {
          finish();
        }
      });
    }

    if (this.mediaRecorderDisabled || this.recordedChunks.length === 0) {
      return null;
    }

    try {
      const mime = this.recorderMimeType || this.recordedChunks[0]?.type || 'audio/webm';
      return new Blob(this.recordedChunks, { type: mime });
    } catch {
      return null;
    }
  }

  private sampleTick(): void {
    if (!this.active || !this.analyser || !this.sampleBuffer) {
      return;
    }

    const elapsedMs = Math.max(0, Date.now() - this.startedAtMs);
    this.analyser.getFloatTimeDomainData(this.sampleBuffer);
    const { dbfs, clippingRatio } = computeRmsAndClipping(this.sampleBuffer);

    if (clippingRatio > this.maxClippingRatio) {
      this.maxClippingRatio = clippingRatio;
    }

    this.callbacks.onLevel?.(dbfs);

    if (!this.baselineFinalized) {
      this.baselineSamples.push(dbfs);
      if (elapsedMs >= BASELINE_WINDOW_MS) {
        this.baselineFinalized = true;
        this.baselineDb = computeMedian(this.baselineSamples);

        if (this.baselineDb > NOISY_THRESHOLD_DB && !this.tooNoisyEmitted) {
          this.tooNoisyEmitted = true;
          this.callbacks.onTooNoisy?.();
          return;
        }
      }
      return;
    }

    const voiceThresholdDb = Math.max(this.baselineDb + 10, -42);
    const isSpeaking = dbfs > voiceThresholdDb;

    if (isSpeaking) {
      if (this.onsetLatencyMs === null) {
        this.onsetLatencyMs = elapsedMs;
      }
      if (this.hasSpoken && this.currentSilenceStartMs !== null) {
        const pauseMs = elapsedMs - this.currentSilenceStartMs;
        if (pauseMs > MID_PAUSE_THRESHOLD_MS) {
          this.midPauseCount += 1;
        }
      }
      this.hasSpoken = true;
      this.lastSpeechAtMs = elapsedMs;
      this.currentSilenceStartMs = null;
    } else if (this.hasSpoken && this.currentSilenceStartMs === null) {
      this.currentSilenceStartMs = elapsedMs;
    }

    if (elapsedMs >= MAX_DURATION_MS && !this.autoStopped) {
      this.triggerAutoStop('max_duration');
      return;
    }

    const silenceAnchorMs = this.lastSpeechAtMs ?? 0;
    const continuousSilenceMs = elapsedMs - silenceAnchorMs;
    if (!isSpeaking && continuousSilenceMs >= SILENCE_AUTO_STOP_MS && !this.autoStopped) {
      this.triggerAutoStop('silence');
    }
  }

  private triggerAutoStop(reason: AutoStopReason): void {
    if (this.autoStopped) {
      return;
    }
    this.autoStopped = true;
    this.clearSamplingTimer();
    this.callbacks.onAutoStop?.(reason);
  }

  private clearSamplingTimer(): void {
    if (this.sampleTimer !== null) {
      clearInterval(this.sampleTimer);
      this.sampleTimer = null;
    }
  }

  private async cleanupResources(): Promise<void> {
    this.clearSamplingTimer();

    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      this.sourceNode = null;
    }

    this.analyser = null;
    this.sampleBuffer = null;

    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors
        }
      }
      this.stream = null;
    }

    if (this.audioContext) {
      const ctx = this.audioContext;
      this.audioContext = null;
      if (ctx.state !== 'closed') {
        try {
          await ctx.close();
        } catch {
          // Ignore AudioContext close errors
        }
      }
    }
  }

  private buildResult(
    durationMs: number,
    audioBlob: Blob | null,
  ): AudioCaptureResult {
    const ambientNoiseDb =
      this.baselineSamples.length > 0
        ? Math.round(this.baselineDb * 10) / 10
        : null;

    return {
      audioBlob,
      audioQuality: classifyAudioQuality(this.baselineDb, this.maxClippingRatio),
      baselineDb: this.baselineDb,
      ambientNoiseDb,
      maxClippingRatio: this.maxClippingRatio,
      onsetLatencyMs: this.onsetLatencyMs,
      midPauseCount: this.midPauseCount,
      durationMs,
    };
  }
}
