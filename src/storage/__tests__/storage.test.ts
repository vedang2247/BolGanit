import { beforeEach, describe, expect, it } from 'vitest';
import { createPlaceholderAudioBlob } from '../../audio/placeholderWav';
import { matchMisconception } from '../../engine/misconceptionMatcher';
import type { ChildQuestionRecord } from '../../types/models';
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
      timestamp: Date.now(),
    };

    await saveRecord(liveRecord);
    await seedDemoData();

    const combined = await getAllRecords();
    expect(combined).toHaveLength(19);

    await deleteDemoRecords();
    const remaining = await getAllRecords();
    expect(remaining).toHaveLength(1);
    expect(remaining[0]?.id).toBe('live-1');

    await deleteAllRecords();
    expect(await getAllRecords()).toHaveLength(0);
  });

  it('seeds 18 consistent demo records across 6 rolls, both languages, all tags, and playable WAV blobs', async () => {
    const seeded = await seedDemoData();
    expect(seeded).toHaveLength(18);

    const mrRolls = new Set(
      seeded.filter((r) => r.language === 'mr').map((r) => r.rollNumber),
    );
    const hiRolls = new Set(
      seeded.filter((r) => r.language === 'hi').map((r) => r.rollNumber),
    );
    expect([...mrRolls].sort()).toEqual(['1', '2', '3']);
    expect([...hiRolls].sort()).toEqual(['4', '5', '6']);

    const tags = new Set(seeded.map((r) => r.matchedTag));
    expect(tags.has('Expected')).toBe(true);
    expect(tags.has('subtracted smaller from bigger')).toBe(true);
    expect(tags.has('forgot to carry')).toBe(true);
    expect(tags.has('read ones digit')).toBe(true);
    expect(tags.has('Unclear, needs teacher')).toBe(true);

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
      expect(
        matchMisconception(
          record.questionId,
          record.initialTranscript,
          record.followUpTranscript,
        ).tag,
      ).toBe(record.matchedTag);
    }
  });
});
