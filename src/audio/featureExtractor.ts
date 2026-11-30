import type { AudioQuality, ObservationPill } from '../types/models';

const MIN_DBFS = -100;
const CLIPPING_THRESHOLD = 0.99;

export interface RmsAndClippingResult {
  dbfs: number;
  clippingRatio: number;
}

export interface NeutralObservationParams {
  onsetLatencyMs: number | null;
  midPauseCount: number;
  selfCorrected: boolean;
  retryCount: number;
  audioQuality: AudioQuality;
}

/**
 * Computes RMS level in dBFS (clamped at -100) and fraction of clipped samples (`|sample| >= 0.99`).
 */
export function computeRmsAndClipping(
  samples: Float32Array,
): RmsAndClippingResult {
  if (samples.length === 0) {
    return { dbfs: MIN_DBFS, clippingRatio: 0 };
  }

  let sumSquares = 0;
  let clippedCount = 0;

  for (let i = 0; i < samples.length; i += 1) {
    const sample = samples[i];
    sumSquares += sample * sample;
    if (Math.abs(sample) >= CLIPPING_THRESHOLD) {
      clippedCount += 1;
    }
  }

  const rms = Math.sqrt(sumSquares / samples.length);
  const dbfs = rms > 0 ? Math.max(MIN_DBFS, 20 * Math.log10(rms)) : MIN_DBFS;
  const clippingRatio = clippedCount / samples.length;

  return { dbfs, clippingRatio };
}

/**
 * Classifies acoustic capture quality from ambient baseline dBFS and peak clipping ratio.
 */
export function classifyAudioQuality(
  baselineDb: number,
  maxClippingRatio: number,
): AudioQuality {
  if (baselineDb > -28) {
    return 'noisy';
  }
  if (maxClippingRatio > 0.02) {
    return 'clipped';
  }
  return 'ok';
}

/**
 * Produces strictly neutral, observable speech/audio pills for the teacher view.
 * Never produces emotion, confidence scores, or diagnostic labels.
 */
export function buildNeutralObservations(
  params: NeutralObservationParams,
): ObservationPill[] {
  const pills: ObservationPill[] = [];

  if (params.onsetLatencyMs !== null && params.onsetLatencyMs > 4000) {
    pills.push('Long pause before answering (>4s)');
  }
  if (params.midPauseCount > 0) {
    pills.push('Paused mid-answer');
  }
  if (params.selfCorrected) {
    pills.push('Changed answer aloud');
  }
  if (params.retryCount >= 2) {
    pills.push('2 retries needed');
  }
  if (params.audioQuality === 'noisy') {
    pills.push('Noisy room — verify audio');
  }

  return pills;
}
