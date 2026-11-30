import { createPlaceholderAudioBlob } from '../audio/placeholderWav';
import type {
  AudioQuality,
  ChildQuestionRecord,
  Language,
  MatchedTag,
  ObservationPill,
  QuestionId,
} from '../types/models';
import { saveRecord } from './db';

interface DemoSeedTemplate {
  rollNumber: string;
  language: Language;
  questionId: QuestionId;
  initialTranscript: string;
  followUpTranscript: string;
  matchedTag: MatchedTag;
  audioQuality: AudioQuality;
  observations: ObservationPill[];
  retryCount: number;
  durationMs: number;
  initialFreqHz: number;
  followUpFreqHz: number | null;
}

const DEMO_TEMPLATES: readonly DemoSeedTemplate[] = [
  // Roll 1 — Marathi
  {
    rollNumber: '1',
    language: 'mr',
    questionId: 'Q1',
    initialTranscript: '35',
    followUpTranscript:
      'chaar madhun ek gele, teen rahile. Sat madhun don gele, paach rahile',
    matchedTag: 'subtracted smaller from bigger',
    audioQuality: 'ok',
    observations: ['Long pause before answering (>4s)'],
    retryCount: 0,
    durationMs: 14200,
    initialFreqHz: 330,
    followUpFreqHz: 370,
  },
  {
    rollNumber: '1',
    language: 'mr',
    questionId: 'Q2',
    initialTranscript: '43',
    followUpTranscript: 'aath ani paach tera, teen lihile; teen ani ek char',
    matchedTag: 'forgot to carry',
    audioQuality: 'ok',
    observations: ['Paused mid-answer'],
    retryCount: 0,
    durationMs: 13600,
    initialFreqHz: 340,
    followUpFreqHz: 380,
  },
  {
    rollNumber: '1',
    language: 'mr',
    questionId: 'Q3',
    initialTranscript: 'paach',
    followUpTranscript: '',
    matchedTag: 'Expected',
    audioQuality: 'ok',
    observations: [],
    retryCount: 0,
    durationMs: 4800,
    initialFreqHz: 420,
    followUpFreqHz: null,
  },

  // Roll 2 — Marathi
  {
    rollNumber: '2',
    language: 'mr',
    questionId: 'Q1',
    initialTranscript: 'पंचवीस',
    followUpTranscript: '',
    matchedTag: 'Expected',
    audioQuality: 'ok',
    observations: [],
    retryCount: 0,
    durationMs: 5400,
    initialFreqHz: 410,
    followUpFreqHz: null,
  },
  {
    rollNumber: '2',
    language: 'mr',
    questionId: 'Q2',
    initialTranscript: 'trepann',
    followUpTranscript: '',
    matchedTag: 'Expected',
    audioQuality: 'ok',
    observations: [],
    retryCount: 0,
    durationMs: 6100,
    initialFreqHz: 430,
    followUpFreqHz: null,
  },
  {
    rollNumber: '2',
    language: 'mr',
    questionId: 'Q3',
    initialTranscript: 'teen',
    followUpTranscript: 'shevatcha akda teen aahe',
    matchedTag: 'read ones digit',
    audioQuality: 'ok',
    observations: [],
    retryCount: 0,
    durationMs: 9200,
    initialFreqHz: 350,
    followUpFreqHz: 390,
  },

  // Roll 3 — Marathi
  {
    rollNumber: '3',
    language: 'mr',
    questionId: 'Q1',
    initialTranscript: 'पस्तीस',
    followUpTranscript:
      'चार मधून एक गेले तीन राहिले सात मधून दोन गेले पाच राहिले',
    matchedTag: 'subtracted smaller from bigger',
    audioQuality: 'ok',
    observations: ['Long pause before answering (>4s)'],
    retryCount: 1,
    durationMs: 16400,
    initialFreqHz: 320,
    followUpFreqHz: 360,
  },
  {
    rollNumber: '3',
    language: 'mr',
    questionId: 'Q2',
    initialTranscript: '12',
    followUpTranscript: 'mala mahit nahi',
    matchedTag: 'Unclear, needs teacher',
    audioQuality: 'noisy',
    observations: ['Noisy room — verify audio', '2 retries needed'],
    retryCount: 2,
    durationMs: 18500,
    initialFreqHz: 290,
    followUpFreqHz: 310,
  },
  {
    rollNumber: '3',
    language: 'mr',
    questionId: 'Q3',
    initialTranscript: 'teen nahi paach',
    followUpTranscript: '',
    matchedTag: 'Expected',
    audioQuality: 'ok',
    observations: ['Changed answer aloud'],
    retryCount: 0,
    durationMs: 7300,
    initialFreqHz: 400,
    followUpFreqHz: null,
  },

  // Roll 4 — Hindi
  {
    rollNumber: '4',
    language: 'hi',
    questionId: 'Q1',
    initialTranscript: 'paintis',
    followUpTranscript:
      'chaar mein se ek gaya, teen bacha. Saat mein se do gaye, paanch bacha',
    matchedTag: 'subtracted smaller from bigger',
    audioQuality: 'ok',
    observations: ['Paused mid-answer'],
    retryCount: 0,
    durationMs: 14800,
    initialFreqHz: 335,
    followUpFreqHz: 375,
  },
  {
    rollNumber: '4',
    language: 'hi',
    questionId: 'Q2',
    initialTranscript: '43',
    followUpTranscript: 'aath aur paanch terah, teen likha; teen aur ek chaar',
    matchedTag: 'forgot to carry',
    audioQuality: 'ok',
    observations: [],
    retryCount: 0,
    durationMs: 12900,
    initialFreqHz: 345,
    followUpFreqHz: 385,
  },
  {
    rollNumber: '4',
    language: 'hi',
    questionId: 'Q3',
    initialTranscript: 'तीन',
    followUpTranscript: 'आखिरी अंक तीन है',
    matchedTag: 'read ones digit',
    audioQuality: 'ok',
    observations: [],
    retryCount: 0,
    durationMs: 8600,
    initialFreqHz: 355,
    followUpFreqHz: 395,
  },

  // Roll 5 — Hindi
  {
    rollNumber: '5',
    language: 'hi',
    questionId: 'Q1',
    initialTranscript: 'पच्चीस',
    followUpTranscript: '',
    matchedTag: 'Expected',
    audioQuality: 'ok',
    observations: [],
    retryCount: 0,
    durationMs: 5200,
    initialFreqHz: 415,
    followUpFreqHz: null,
  },
  {
    rollNumber: '5',
    language: 'hi',
    questionId: 'Q2',
    initialTranscript: 'तैंतालीस',
    followUpTranscript: 'आठ और पांच तेरह का तीन, तीन और एक चार',
    matchedTag: 'forgot to carry',
    audioQuality: 'noisy',
    observations: ['Noisy room — verify audio'],
    retryCount: 1,
    durationMs: 15100,
    initialFreqHz: 325,
    followUpFreqHz: 365,
  },
  {
    rollNumber: '5',
    language: 'hi',
    questionId: 'Q3',
    initialTranscript: 'पांच',
    followUpTranscript: '',
    matchedTag: 'Expected',
    audioQuality: 'ok',
    observations: [],
    retryCount: 0,
    durationMs: 4600,
    initialFreqHz: 440,
    followUpFreqHz: null,
  },

  // Roll 6 — Hindi
  {
    rollNumber: '6',
    language: 'hi',
    questionId: 'Q1',
    initialTranscript: '12',
    followUpTranscript: 'kuch nahi',
    matchedTag: 'Unclear, needs teacher',
    audioQuality: 'clipped',
    observations: ['Long pause before answering (>4s)', '2 retries needed'],
    retryCount: 2,
    durationMs: 17900,
    initialFreqHz: 280,
    followUpFreqHz: 300,
  },
  {
    rollNumber: '6',
    language: 'hi',
    questionId: 'Q2',
    initialTranscript: '53',
    followUpTranscript: '',
    matchedTag: 'Expected',
    audioQuality: 'ok',
    observations: [],
    retryCount: 0,
    durationMs: 5800,
    initialFreqHz: 425,
    followUpFreqHz: null,
  },
  {
    rollNumber: '6',
    language: 'hi',
    questionId: 'Q3',
    initialTranscript: '3',
    followUpTranscript: 'piche teen hai',
    matchedTag: 'read ones digit',
    audioQuality: 'ok',
    observations: ['Paused mid-answer'],
    retryCount: 1,
    durationMs: 10400,
    initialFreqHz: 350,
    followUpFreqHz: 390,
  },
];

/**
 * Seeds 18 realistic demo records (Roll Numbers 1–3 in Marathi, 4–6 in Hindi; 3 questions each)
 * with playable local WAV Blobs. Uses deterministic IDs so repeated calls stay idempotent.
 */
export async function seedDemoData(): Promise<ChildQuestionRecord[]> {
  const baseTimestamp = Date.now() - DEMO_TEMPLATES.length * 60_000;
  const records: ChildQuestionRecord[] = DEMO_TEMPLATES.map((item, idx) => ({
    id: `demo-r${item.rollNumber}-${item.questionId}`,
    rollNumber: item.rollNumber,
    language: item.language,
    questionId: item.questionId,
    initialTranscript: item.initialTranscript,
    followUpTranscript: item.followUpTranscript,
    initialAudioBlob: createPlaceholderAudioBlob(item.initialFreqHz, 1.2),
    followUpAudioBlob:
      item.followUpFreqHz !== null
        ? createPlaceholderAudioBlob(item.followUpFreqHz, 1.2)
        : null,
    matchedTag: item.matchedTag,
    audioQuality: item.audioQuality,
    observations: [...item.observations],
    retryCount: item.retryCount,
    durationMs: item.durationMs,
    timestamp: baseTimestamp + idx * 60_000,
    isDemo: true,
  }));

  for (const record of records) {
    await saveRecord(record);
  }

  return records;
}
