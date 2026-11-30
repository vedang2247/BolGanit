import { describe, expect, it } from 'vitest';
import { buildSpeechDeliveryMetrics } from '../../audio/featureExtractor';
import { seedDemoData } from '../../storage/demoSeed';
import type { ChildQuestionRecord } from '../../types/models';
import {
  computeChildReports,
  computeClassOverviewStats,
  formatDurationMinutesSeconds,
  formatSecondsTenths,
} from '../teacherAnalytics';

function makeRecord(
  overrides: Partial<ChildQuestionRecord>,
): ChildQuestionRecord {
  const retryCount = overrides.retryCount ?? 0;
  const durationMs = overrides.durationMs ?? 5000;
  const audioQuality = overrides.audioQuality ?? 'ok';

  return {
    id: 'r1-Q1',
    rollNumber: '1',
    language: 'mr',
    questionId: 'Q1',
    initialTranscript: '25',
    followUpTranscript: '',
    initialAudioBlob: null,
    followUpAudioBlob: null,
    matchedTag: 'Expected',
    audioQuality,
    observations: [],
    retryCount,
    durationMs,
    deliveryMetrics: buildSpeechDeliveryMetrics({
      onsetLatencyMs: 1200,
      speakingDurationMs: durationMs,
      midPauseCount: 0,
      selfCorrected: false,
      retryCount,
      ambientNoiseDb: -46,
      audioQuality,
    }),
    timestamp: 1_700_000_000_000,
    ...overrides,
  };
}

describe('teacherAnalytics', () => {
  it('formats durations as Xm Ys and seconds with tenths or N/A', () => {
    expect(formatDurationMinutesSeconds(0)).toBe('0m 0s');
    expect(formatDurationMinutesSeconds(32000)).toBe('0m 32s');
    expect(formatDurationMinutesSeconds(75400)).toBe('1m 15s');

    expect(formatSecondsTenths(null)).toBe('N/A');
    expect(formatSecondsTenths(4800)).toBe('4.8s');
    expect(formatSecondsTenths(6200)).toBe('6.2s');
  });

  it('aggregates per-child reports sorted numerically with delivery summary, latency average, and audio summary', () => {
    const records: ChildQuestionRecord[] = [
      makeRecord({
        id: 'r10-Q1',
        rollNumber: '10',
        language: 'ta',
        questionId: 'Q1',
        initialTranscript: 'முப்பத்தைந்து',
        deliveryMetrics: buildSpeechDeliveryMetrics({
          onsetLatencyMs: 4800,
          speakingDurationMs: 6200,
          midPauseCount: 2,
          selfCorrected: false,
          retryCount: 1,
          ambientNoiseDb: -44,
          audioQuality: 'ok',
        }),
        durationMs: 6200,
        retryCount: 1,
      }),
      makeRecord({
        id: 'r10-Q2',
        rollNumber: '10',
        language: 'ta',
        questionId: 'Q2',
        initialTranscript: '53',
        audioQuality: 'unavailable',
        deliveryMetrics: buildSpeechDeliveryMetrics({
          onsetLatencyMs: null,
          speakingDurationMs: 0,
          midPauseCount: 0,
          selfCorrected: true,
          retryCount: 0,
          ambientNoiseDb: null,
          audioQuality: 'unavailable',
        }),
        durationMs: 0,
      }),
      makeRecord({
        id: 'r2-Q1',
        rollNumber: '2',
        language: 'hi',
        questionId: 'Q1',
        initialTranscript: 'umm',
        audioQuality: 'noisy',
        matchedTag: 'Unclear, needs teacher',
        retryCount: 2,
        durationMs: 12000,
        deliveryMetrics: buildSpeechDeliveryMetrics({
          onsetLatencyMs: 3000,
          speakingDurationMs: 12000,
          midPauseCount: 1,
          selfCorrected: false,
          retryCount: 2,
          ambientNoiseDb: -24,
          audioQuality: 'noisy',
        }),
      }),
    ];

    const reports = computeChildReports(records);
    expect(reports.map((r) => r.rollNumber)).toEqual(['2', '10']);

    const roll10 = reports[1]!;
    expect(roll10.language).toBe('ta');
    expect(roll10.questionCount).toBe(2);
    expect(roll10.avgLatencyMs).toBe(4800);
    expect(roll10.totalDurationMs).toBe(6200);
    expect(roll10.totalMidPauses).toBe(2);
    expect(roll10.totalRetries).toBe(1);
    expect(roll10.selfCorrectionCount).toBe(1);
    expect(roll10.overallDeliverySummary).toBe('Hesitant / needed extra time');
    expect(roll10.audioQualitySummary).toBe('1 ok, 1 typed');

    const stats = computeClassOverviewStats(records, reports);
    expect(stats.childrenChecked).toBe(2);
    expect(stats.totalQuestions).toBe(3);
    expect(stats.usableVoiceCaptureCount).toBe(2);
    expect(stats.usableVoiceCapturePct).toBe(67);
    expect(stats.avgCheckTimeMs).toBe(9100);
    expect(stats.deliveryCounts).toEqual({
      'Steady delivery': 0,
      'Hesitant / needed extra time': 1,
      'Noisy or unclear audio': 1,
    });
    expect(stats.languageBreakdown).toEqual([
      { language: 'hi', label: 'Hindi', childCount: 1 },
      { language: 'ta', label: 'Tamil', childCount: 1 },
    ]);
  });

  it('computes overview stats across all 7 demo children and 21 records cleanly', async () => {
    const demoRecords = await seedDemoData();
    const reports = computeChildReports(demoRecords);
    const stats = computeClassOverviewStats(demoRecords, reports);

    expect(stats.childrenChecked).toBe(7);
    expect(stats.totalQuestions).toBe(21);
    expect(stats.usableVoiceCaptureCount).toBe(21);
    expect(stats.usableVoiceCapturePct).toBe(100);
    expect(stats.deliveryCounts).toEqual({
      'Steady delivery': 1,
      'Hesitant / needed extra time': 3,
      'Noisy or unclear audio': 3,
    });
    expect(stats.languageBreakdown).toHaveLength(7);
  });
});
