import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildSpeechDeliveryMetrics,
  computeDeliverySummary,
} from '../../audio/featureExtractor';
import { createPlaceholderAudioBlob } from '../../audio/placeholderWav';
import { matchMisconception } from '../../engine/misconceptionMatcher';
import type { ChildQuestionRecord, Language } from '../../types/models';
import {
  deleteAllRecords,
  deleteDemoRecords,
  getAllRecords,
  saveRecord,
} from '../db';
import { seedDemoData } from '../demoSeed';

describe('createPlaceholderAudioBlob', () => {
  it('generates a valid 1.2s 16kHz 16-bit mono PCM WAV Blob', async () => {
    const blob = createPlaceholderAudioBlob();
    expect(blob.type).toBe('audio/wav');
    expect(blob.size).toBe(44 + 16000 * 1.2 * 2);

    const bytes = new Uint8Array(await blob.arrayBuffer());
    const ascii = (start: number, len: number) =>
      String.fromCharCode(...bytes.slice(start, start + len));
    expect(ascii(0, 4)).toBe('RIFF');
    expect(ascii(8, 4)).toBe('WAVE');
    expect(ascii(12, 4)).toBe('fmt ');
    expect(ascii(36, 4)).toBe('data');
  });
});

describe('db and demoSeed (in-memory fallback in test runtime)', () => {
  beforeEach(async () => {
    await deleteAllRecords();
  });

  it('saves, lists, selectively clears demo records, and deletes all records', async () => {
    const liveRecord: ChildQuestionRecord = {
      id: 'live-1',
      rollNumber: '12',
      language: 'mr',
      questionId: 'Q1',
      initialTranscript: '25',
      followUpTranscript: '',
      initialAudioBlob: createPlaceholderAudioBlob(),
      followUpAudioBlob: null,
      matchedTag: 'Expected',
      audioQuality: 'ok',
      observations: [],
      retryCount: 0,
      durationMs: 3200,
      deliveryMetrics: buildSpeechDeliveryMetrics({
        onsetLatencyMs: 900,
        speakingDurationMs: 3200,
        midPauseCount: 0,
        selfCorrected: false,
        retryCount: 0,
        ambientNoiseDb: -46,
        audioQuality: 'ok',
      }),
      timestamp: Date.now(),
    };

    await saveRecord(liveRecord);
    await seedDemoData();

    const combined = await getAllRecords();
    expect(combined).toHaveLength(22);

    await deleteDemoRecords();
    const remaining = await getAllRecords();
    expect(remaining).toHaveLength(1);
    expect(remaining[0]?.id).toBe('live-1');

    await deleteAllRecords();
    expect(await getAllRecords()).toHaveLength(0);
  });

  it('seeds 21 consistent demo records across 7 rolls, all 7 languages, all tags, deliveryMetrics, and WAV blobs', async () => {
    const seeded = await seedDemoData();
    expect(seeded).toHaveLength(21);

    const rollLanguageMap = new Map<string, Set<Language>>();
    for (const record of seeded) {
      const langs = rollLanguageMap.get(record.rollNumber) ?? new Set<Language>();
      langs.add(record.language);
      rollLanguageMap.set(record.rollNumber, langs);
    }

    expect([...rollLanguageMap.keys()].sort()).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
    ]);
    expect([...rollLanguageMap.get('1')!]).toEqual(['mr']);
    expect([...rollLanguageMap.get('2')!]).toEqual(['hi']);
    expect([...rollLanguageMap.get('3')!]).toEqual(['ta']);
    expect([...rollLanguageMap.get('4')!]).toEqual(['te']);
    expect([...rollLanguageMap.get('5')!]).toEqual(['or']);
    expect([...rollLanguageMap.get('6')!]).toEqual(['bn']);
    expect([...rollLanguageMap.get('7')!]).toEqual(['gu']);

    const tags = new Set(seeded.map((r) => r.matchedTag));
    expect(tags.has('Expected')).toBe(true);
    expect(tags.has('subtracted smaller from bigger')).toBe(true);
    expect(tags.has('forgot to carry')).toBe(true);
    expect(tags.has('read ones digit')).toBe(true);
    expect(tags.has('Unclear, needs teacher')).toBe(true);

    const deliverySummaries = new Set(
      seeded.map((r) => r.deliveryMetrics.deliverySummary),
    );
    expect(deliverySummaries.has('Steady delivery')).toBe(true);
    expect(deliverySummaries.has('Hesitant / needed extra time')).toBe(true);
    expect(deliverySummaries.has('Noisy or unclear audio')).toBe(true);

    const hasObservations = seeded.some((r) => r.observations.length > 0);
    expect(hasObservations).toBe(true);

    for (const record of seeded) {
      expect(record.isDemo).toBe(true);
      expect(record.initialAudioBlob).not.toBeNull();
      expect(record.initialAudioBlob?.type).toBe('audio/wav');
      if (record.followUpTranscript.trim() !== '') {
        expect(record.followUpAudioBlob).not.toBeNull();
        expect(record.followUpAudioBlob?.type).toBe('audio/wav');
      }
      expect(record.deliveryMetrics.audioQuality).toBe(record.audioQuality);
      expect(record.deliveryMetrics.retryCount).toBe(record.retryCount);
      expect(record.deliveryMetrics.speakingDurationMs).toBe(record.durationMs);
      expect(record.deliveryMetrics.deliverySummary).toBe(
        computeDeliverySummary(record.deliveryMetrics),
      );
      expect(
        matchMisconception(
          record.questionId,
          record.initialTranscript,
          record.followUpTranscript,
          record.language,
        ).tag,
      ).toBe(record.matchedTag);
    }
  });
});
