import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildNeutralObservations,
  classifyAudioQuality,
  computeRmsAndClipping,
} from '../featureExtractor';
import { AudioCaptureController } from '../audioCapture';

function fillBufferWithAmplitude(target: Float32Array, amplitude: number): void {
  target.fill(amplitude);
}

describe('featureExtractor', () => {
  it('computes dBFS and clipping ratio accurately', () => {
    const empty = computeRmsAndClipping(new Float32Array(0));
    expect(empty).toEqual({ dbfs: -100, clippingRatio: 0 });

    const quiet = computeRmsAndClipping(new Float32Array(1024).fill(0.01));
    expect(quiet.dbfs).toBeCloseTo(-40, 1);
    expect(quiet.clippingRatio).toBe(0);

    const clippedSamples = new Float32Array(100).fill(0.1);
    clippedSamples[0] = 0.995;
    clippedSamples[1] = -0.995;
    clippedSamples[2] = 1.0;
    const clipped = computeRmsAndClipping(clippedSamples);
    expect(clipped.clippingRatio).toBeCloseTo(0.03, 5);
  });

  it('classifies audio quality according to baselineDb and clipping thresholds', () => {
    expect(classifyAudioQuality(-27.5, 0)).toBe('noisy');
    expect(classifyAudioQuality(-28, 0.03)).toBe('clipped');
    expect(classifyAudioQuality(-35, 0.02)).toBe('ok');
    expect(classifyAudioQuality(-45, 0)).toBe('ok');
  });

  it('builds strictly neutral observation pills without emotion or diagnostic labels', () => {
    const pills = buildNeutralObservations({
      onsetLatencyMs: 4200,
      midPauseCount: 2,
      selfCorrected: true,
      retryCount: 2,
      audioQuality: 'noisy',
    });

    expect(pills).toEqual([
      'Long pause before answering (>4s)',
      'Paused mid-answer',
      'Changed answer aloud',
      '2 retries needed',
      'Noisy room — verify audio',
    ]);

    expect(
      buildNeutralObservations({
        onsetLatencyMs: 1200,
        midPauseCount: 0,
        selfCorrected: false,
        retryCount: 1,
        audioQuality: 'ok',
      }),
    ).toEqual([]);
  });
});

describe('AudioCaptureController', () => {
  let currentAmplitude = 0.005; // ~ -46 dBFS quiet room
  let trackStopSpy: ReturnType<typeof vi.fn>;
  let closeCtxSpy: ReturnType<typeof vi.fn>;
  let recorderStopShouldThrow = false;
  let recorderStartShouldThrow = false;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-30T09:00:00.000Z'));
    currentAmplitude = 0.005;
    recorderStopShouldThrow = false;
    recorderStartShouldThrow = false;

    trackStopSpy = vi.fn();
    closeCtxSpy = vi.fn(async () => {});

    const fakeStream = {
      getTracks: () => [{ stop: trackStopSpy }],
    } as unknown as MediaStream;

    vi.stubGlobal('navigator', {
      mediaDevices: {
        getUserMedia: vi.fn(async () => fakeStream),
      },
    });

    class MockAudioContext {
      state = 'running';
      resume = vi.fn(async () => {});
      close = closeCtxSpy;
      createMediaStreamSource = vi.fn(() => ({
        connect: vi.fn(),
        disconnect: vi.fn(),
      }));
      createAnalyser = vi.fn(() => ({
        fftSize: 1024,
        getFloatTimeDomainData: (buf: Float32Array) => {
          fillBufferWithAmplitude(buf, currentAmplitude);
        },
      }));
    }

    class MockMediaRecorder {
      static isTypeSupported = vi.fn((mime: string) => mime === 'audio/webm');
      state: RecordingState = 'inactive';
      mimeType: string;
      ondataavailable: ((ev: BlobEvent) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;

      constructor(_stream: MediaStream, opts?: MediaRecorderOptions) {
        this.mimeType = opts?.mimeType ?? 'audio/webm';
      }

      start() {
        if (recorderStartShouldThrow) {
          throw new Error('Android mic conflict');
        }
        this.state = 'recording';
      }

      stop() {
        if (recorderStopShouldThrow) {
          throw new Error('Stop error');
        }
        this.state = 'inactive';
        this.ondataavailable?.({
          data: new Blob(['audio-bytes'], { type: this.mimeType }),
        } as BlobEvent);
        this.onstop?.();
      }
    }

    vi.stubGlobal('window', {
      AudioContext: MockAudioContext,
    });
    vi.stubGlobal('MediaRecorder', MockMediaRecorder);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('emits onTooNoisy when 500ms ambient baseline exceeds -28 dBFS', async () => {
    currentAmplitude = 0.08; // ~ -21.9 dBFS
    const onTooNoisy = vi.fn();
    const controller = new AudioCaptureController({ onTooNoisy });

    await controller.start();
    await vi.advanceTimersByTimeAsync(500);

    expect(onTooNoisy).toHaveBeenCalledTimes(1);

    const result = await controller.stop();
    expect(result.audioQuality).toBe('noisy');
    expect(trackStopSpy).toHaveBeenCalledTimes(1);
    expect(closeCtxSpy).toHaveBeenCalledTimes(1);
  });

  it('tracks voice onset, mid-answer pause (>1000ms), and triggers 6s silence auto-stop', async () => {
    const onAutoStop = vi.fn();
    const controller = new AudioCaptureController({ onAutoStop });

    await controller.start();
    // 500ms baseline (~ -46 dBFS)
    await vi.advanceTimersByTimeAsync(500);

    // Silence until 1000ms, then speak at 1050ms (~ -14 dBFS)
    await vi.advanceTimersByTimeAsync(500);
    currentAmplitude = 0.2;
    await vi.advanceTimersByTimeAsync(200); // spoken until 1200ms

    // Pause for 1200ms (> 1000ms mid-answer pause)
    currentAmplitude = 0.005;
    await vi.advanceTimersByTimeAsync(1200);

    // Resume speaking briefly until 2600ms
    currentAmplitude = 0.2;
    await vi.advanceTimersByTimeAsync(200);

    // Continuous silence for 6000ms -> auto-stop('silence')
    currentAmplitude = 0.005;
    await vi.advanceTimersByTimeAsync(6000);

    expect(onAutoStop).toHaveBeenCalledWith('silence');

    const result = await controller.stop();
    expect(result.onsetLatencyMs).toBe(1050);
    expect(result.midPauseCount).toBe(1);
    expect(result.audioQuality).toBe('ok');
    expect(result.ambientNoiseDb).not.toBeNull();
    expect(result.ambientNoiseDb!).toBeCloseTo(-46, 0);
    expect(result.audioBlob).not.toBeNull();
    expect(result.audioBlob?.type).toBe('audio/webm');
    expect(trackStopSpy).toHaveBeenCalledTimes(1);
    expect(closeCtxSpy).toHaveBeenCalledTimes(1);
  });

  it('triggers 15s hard cap max_duration auto-stop', async () => {
    const onAutoStop = vi.fn();
    const controller = new AudioCaptureController({ onAutoStop });

    await controller.start();
    await vi.advanceTimersByTimeAsync(500);
    currentAmplitude = 0.2; // continuous speaking so silence timer never fires
    await vi.advanceTimersByTimeAsync(14500);

    expect(onAutoStop).toHaveBeenCalledWith('max_duration');
    await controller.stop();
  });

  it('handles Android MediaRecorder start errors and disableMediaRecorder() gracefully', async () => {
    recorderStartShouldThrow = true;
    const controller1 = new AudioCaptureController();
    await expect(controller1.start()).resolves.toBeUndefined();
    const res1 = await controller1.stop();
    expect(res1.audioBlob).toBeNull();
    expect(res1.audioQuality).toBe('ok');

    recorderStartShouldThrow = false;
    const controller2 = new AudioCaptureController();
    await controller2.start();
    controller2.disableMediaRecorder();
    const res2 = await controller2.stop();
    expect(res2.audioBlob).toBeNull();
    expect(trackStopSpy).toHaveBeenCalled();
    expect(closeCtxSpy).toHaveBeenCalled();
  });
});
