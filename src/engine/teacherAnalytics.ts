import { buildSpeechDeliveryMetrics } from '../audio/featureExtractor';
import { getLanguageConfig, LANGUAGE_LIST } from '../data/languages';
import type {
  AudioQuality,
  ChildQuestionRecord,
  DeliverySummary,
  Language,
  QuestionId,
  SpeechDeliveryMetrics,
} from '../types/models';
import { extractNumbers } from './numberNormalizer';

export interface ChildReportSummary {
  rollNumber: string;
  language: Language;
  recordsByQuestion: Partial<Record<QuestionId, ChildQuestionRecord>>;
  records: ChildQuestionRecord[];
  questionCount: number;
  lastTimestamp: number;
  totalDurationMs: number;
  overallDeliverySummary: DeliverySummary;
  avgLatencyMs: number | null;
  totalMidPauses: number;
  totalRetries: number;
  selfCorrectionCount: number;
  audioQualitySummary: string;
}

export interface ClassOverviewStats {
  childrenChecked: number;
  totalQuestions: number;
  usableVoiceCaptureCount: number;
  usableVoiceCapturePct: number;
  avgCheckTimeMs: number;
  deliveryCounts: Record<DeliverySummary, number>;
  languageBreakdown: Array<{
    language: Language;
    label: string;
    childCount: number;
  }>;
}

const QUESTION_ORDER: readonly QuestionId[] = ['Q1', 'Q2', 'Q3'];

/**
 * Safely returns `SpeechDeliveryMetrics` for a record, computing defaults if an older record
 * stored locally lacks precomputed `deliveryMetrics`.
 */
export function getSafeDeliveryMetrics(
  record: ChildQuestionRecord,
): SpeechDeliveryMetrics {
  if (record.deliveryMetrics) {
    return record.deliveryMetrics;
  }
  return buildSpeechDeliveryMetrics({
    onsetLatencyMs: null,
    speakingDurationMs: record.durationMs ?? 0,
    midPauseCount: 0,
    selfCorrected: false,
    retryCount: record.retryCount ?? 0,
    ambientNoiseDb: null,
    audioQuality: record.audioQuality ?? 'ok',
  });
}

/** Formats milliseconds as `Xm Ys` (e.g. `1m 14s`, `0m 32s`). */
export function formatDurationMinutesSeconds(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
}

/** Formats latency or duration milliseconds as `X.Xs`, or `'N/A'` when null. */
export function formatSecondsTenths(ms: number | null): string {
  if (ms === null || Number.isNaN(ms)) {
    return 'N/A';
  }
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`;
}

/** Sorts student roll numbers numerically first, then lexicographically. */
export function sortRollNumbers(a: string, b: string): number {
  const numA = Number(a);
  const numB = Number(b);
  if (
    a.trim() !== '' &&
    b.trim() !== '' &&
    Number.isFinite(numA) &&
    Number.isFinite(numB)
  ) {
    if (numA !== numB) {
      return numA - numB;
    }
  }
  return a.localeCompare(b);
}

function summarizeChildDelivery(
  summaries: readonly DeliverySummary[],
): DeliverySummary {
  if (summaries.includes('Noisy or unclear audio')) {
    return 'Noisy or unclear audio';
  }
  if (summaries.includes('Hesitant / needed extra time')) {
    return 'Hesitant / needed extra time';
  }
  return 'Steady delivery';
}

function summarizeAudioQualities(qualities: readonly AudioQuality[]): string {
  if (qualities.length === 0) {
    return 'N/A';
  }

  const counts: Record<AudioQuality, number> = {
    ok: 0,
    noisy: 0,
    clipped: 0,
    unavailable: 0,
  };
  for (const quality of qualities) {
    counts[quality] += 1;
  }

  if (counts.ok === qualities.length) {
    return 'All ok';
  }
  if (counts.unavailable === qualities.length) {
    return 'Typed fallback (no audio)';
  }

  const parts: string[] = [];
  if (counts.ok > 0) parts.push(`${counts.ok} ok`);
  if (counts.noisy > 0) parts.push(`${counts.noisy} noisy`);
  if (counts.clipped > 0) parts.push(`${counts.clipped} clipped`);
  if (counts.unavailable > 0) parts.push(`${counts.unavailable} typed`);
  return parts.join(', ');
}

/**
 * Aggregates stored question records into per-child reports sorted by roll number.
 */
export function computeChildReports(
  records: readonly ChildQuestionRecord[],
): ChildReportSummary[] {
  const grouped = new Map<string, ChildQuestionRecord[]>();
  for (const record of records) {
    const bucket = grouped.get(record.rollNumber);
    if (bucket) {
      bucket.push(record);
    } else {
      grouped.set(record.rollNumber, [record]);
    }
  }

  const sortedRolls = [...grouped.keys()].sort(sortRollNumbers);

  return sortedRolls.map((rollNumber) => {
    const rawGroup = grouped.get(rollNumber) ?? [];
    const recordsByQuestion: Partial<Record<QuestionId, ChildQuestionRecord>> =
      {};

    let latestRecord = rawGroup[0];
    for (const rec of rawGroup) {
      if (rec.timestamp >= latestRecord.timestamp) {
        latestRecord = rec;
      }
      const existing = recordsByQuestion[rec.questionId];
      if (!existing || rec.timestamp >= existing.timestamp) {
        recordsByQuestion[rec.questionId] = rec;
      }
    }

    const orderedRecords = QUESTION_ORDER.map((qId) => recordsByQuestion[qId])
      .filter((item): item is ChildQuestionRecord => item !== undefined);

    let totalDurationMs = 0;
    let totalMidPauses = 0;
    let totalRetries = 0;
    let selfCorrectionCount = 0;
    const latencies: number[] = [];
    const deliverySummaries: DeliverySummary[] = [];
    const qualities: AudioQuality[] = [];

    for (const rec of orderedRecords) {
      const metrics = getSafeDeliveryMetrics(rec);
      totalDurationMs += metrics.speakingDurationMs;
      totalMidPauses += metrics.midPauseCount;
      totalRetries += metrics.retryCount;
      if (metrics.selfCorrected) {
        selfCorrectionCount += 1;
      }
      if (metrics.onsetLatencyMs !== null) {
        latencies.push(metrics.onsetLatencyMs);
      }
      deliverySummaries.push(metrics.deliverySummary);
      qualities.push(metrics.audioQuality);
    }

    const avgLatencyMs =
      latencies.length > 0
        ? Math.round(
            latencies.reduce((sum, val) => sum + val, 0) / latencies.length,
          )
        : null;

    return {
      rollNumber,
      language: latestRecord.language,
      recordsByQuestion,
      records: orderedRecords,
      questionCount: orderedRecords.length,
      lastTimestamp: latestRecord.timestamp,
      totalDurationMs,
      overallDeliverySummary: summarizeChildDelivery(deliverySummaries),
      avgLatencyMs,
      totalMidPauses,
      totalRetries,
      selfCorrectionCount,
      audioQualitySummary: summarizeAudioQualities(qualities),
    };
  });
}

/**
 * Computes live class overview metrics, usable capture rate, delivery counts, and language breakdown.
 */
export function computeClassOverviewStats(
  records: readonly ChildQuestionRecord[],
  childReports?: readonly ChildReportSummary[],
): ClassOverviewStats {
  const reports = childReports ?? computeChildReports(records);

  const usableVoiceCaptureCount = records.reduce((count, record) => {
    const { numbers } = extractNumbers(
      record.initialTranscript,
      record.language,
    );
    return numbers.length > 0 ? count + 1 : count;
  }, 0);

  const usableVoiceCapturePct =
    records.length === 0
      ? 0
      : Math.round((usableVoiceCaptureCount / records.length) * 100);

  const totalCheckTimeMs = reports.reduce(
    (sum, child) => sum + child.totalDurationMs,
    0,
  );
  const avgCheckTimeMs =
    reports.length === 0 ? 0 : Math.round(totalCheckTimeMs / reports.length);

  const deliveryCounts: Record<DeliverySummary, number> = {
    'Steady delivery': 0,
    'Hesitant / needed extra time': 0,
    'Noisy or unclear audio': 0,
  };
  const rollsByLanguage = new Map<Language, Set<string>>();

  for (const report of reports) {
    deliveryCounts[report.overallDeliverySummary] += 1;
    const langSet = rollsByLanguage.get(report.language) ?? new Set<string>();
    langSet.add(report.rollNumber);
    rollsByLanguage.set(report.language, langSet);
  }

  const languageBreakdown = LANGUAGE_LIST.map((cfg) => ({
    language: cfg.code,
    label: getLanguageConfig(cfg.code).label,
    childCount: rollsByLanguage.get(cfg.code)?.size ?? 0,
  })).filter((item) => item.childCount > 0);

  return {
    childrenChecked: reports.length,
    totalQuestions: records.length,
    usableVoiceCaptureCount,
    usableVoiceCapturePct,
    avgCheckTimeMs,
    deliveryCounts,
    languageBreakdown,
  };
}
