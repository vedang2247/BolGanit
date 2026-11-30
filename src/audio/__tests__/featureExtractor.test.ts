import { describe, expect, it } from 'vitest';
import {
  buildNeutralObservations,
  buildSpeechDeliveryMetrics,
  computeDeliverySummary,
} from '../featureExtractor';

describe('computeDeliverySummary', () => {
  it('returns "Noisy or unclear audio" for noisy or clipped audio regardless of timing', () => {
    expect(
      computeDeliverySummary({
        onsetLatencyMs: 600,
        midPauseCount: 0,
        selfCorrected: false,
        retryCount: 0,
        audioQuality: 'noisy',
      }),
    ).toBe('Noisy or unclear audio');

    expect(
      computeDeliverySummary({
        onsetLatencyMs: 5200,
        midPauseCount: 3,
        selfCorrected: true,
        retryCount: 2,
        audioQuality: 'clipped',
      }),
    ).toBe('Noisy or unclear audio');
  });

  it('returns "Hesitant / needed extra time" when latency > 4000, pauses >= 2, retries >= 1, or selfCorrected', () => {
    expect(
      computeDeliverySummary({
        onsetLatencyMs: 4001,
        midPauseCount: 0,
        selfCorrected: false,
        retryCount: 0,
        audioQuality: 'ok',
      }),
    ).toBe('Hesitant / needed extra time');

    expect(
      computeDeliverySummary({
        onsetLatencyMs: 1200,
        midPauseCount: 2,
        selfCorrected: false,
        retryCount: 0,
        audioQuality: 'ok',
      }),
    ).toBe('Hesitant / needed extra time');

    expect(
      computeDeliverySummary({
        onsetLatencyMs: 900,
        midPauseCount: 0,
        selfCorrected: false,
        retryCount: 1,
        audioQuality: 'ok',
      }),
    ).toBe('Hesitant / needed extra time');

    expect(
      computeDeliverySummary({
        onsetLatencyMs: 900,
        midPauseCount: 0,
        selfCorrected: true,
        retryCount: 0,
        audioQuality: 'ok',
      }),
    ).toBe('Hesitant / needed extra time');
  });

  it('handles typed fallback ("unavailable" quality) cleanly from retries and self-corrections', () => {
    expect(
      computeDeliverySummary({
        onsetLatencyMs: null,
        midPauseCount: 0,
        selfCorrected: false,
        retryCount: 0,
        audioQuality: 'unavailable',
      }),
    ).toBe('Steady delivery');

    expect(
      computeDeliverySummary({
        onsetLatencyMs: null,
        midPauseCount: 0,
        selfCorrected: true,
        retryCount: 0,
        audioQuality: 'unavailable',
      }),
    ).toBe('Hesitant / needed extra time');

    expect(
      computeDeliverySummary({
        onsetLatencyMs: null,
        midPauseCount: 0,
        selfCorrected: false,
        retryCount: 1,
        audioQuality: 'unavailable',
      }),
    ).toBe('Hesitant / needed extra time');
  });

  it('returns "Steady delivery" within thresholds and builds matching SpeechDeliveryMetrics', () => {
    expect(
      computeDeliverySummary({
        onsetLatencyMs: 4000,
        midPauseCount: 1,
        selfCorrected: false,
        retryCount: 0,
        audioQuality: 'ok',
      }),
    ).toBe('Steady delivery');

    const metrics = buildSpeechDeliveryMetrics({
      onsetLatencyMs: 4500,
      speakingDurationMs: 9800,
      midPauseCount: 1,
      selfCorrected: false,
      retryCount: 0,
      ambientNoiseDb: -46.5,
      audioQuality: 'ok',
    });

    expect(metrics.deliverySummary).toBe('Hesitant / needed extra time');
    expect(buildNeutralObservations(metrics)).toEqual([
      'Long pause before answering (>4s)',
      'Paused mid-answer',
    ]);
  });
});
