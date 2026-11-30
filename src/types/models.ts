/** Supported child interview languages: Marathi (`mr`) and Hindi (`hi`). */
export type Language = 'mr' | 'hi';

/** Ordered diagnostic math items presented during a child session. */
export type QuestionId = 'Q1' | 'Q2' | 'Q3';

/** Deterministic classification tag assigned to a child's response. */
export type MatchedTag =
  | 'Expected'
  | 'subtracted smaller from bigger'
  | 'forgot to carry'
  | 'read ones digit'
  | 'Unclear, needs teacher';

/** Misconception and review tags that carry actionable teacher reteach tips. */
export type MisconceptionTag = Exclude<MatchedTag, 'Expected'>;

/** Client-side acoustic quality check result for captured voice responses. */
export type AudioQuality = 'ok' | 'noisy' | 'clipped' | 'unavailable';

/** Neutral, observable speech/timing cues surfaced to the teacher. */
export type ObservationPill =
  | 'Long pause before answering (>4s)'
  | 'Paused mid-answer'
  | 'Changed answer aloud'
  | '2 retries needed'
  | 'Noisy room — verify audio';

/** Bilingual spoken prompt text: Devanagari for `mr-IN`/`hi-IN` TTS, Roman for `en-IN` fallback. */
export interface SpokenPrompt {
  devanagari: string;
  roman: string;
}

/** Definition for a single diagnostic question item. */
export interface QuestionSpec {
  id: QuestionId;
  displayText: string;
  expectedAnswer: number;
  prompts: Record<Language, SpokenPrompt>;
}

/** Shared conversational prompts spoken during follow-up, retry, and completion. */
export interface SystemPrompts {
  followUp: SpokenPrompt;
  retry: SpokenPrompt;
  finish: SpokenPrompt;
}

/** Locally persisted record for one child's response to one question. */
export interface ChildQuestionRecord {
  id: string;
  rollNumber: string;
  language: Language;
  questionId: QuestionId;
  initialTranscript: string;
  followUpTranscript: string;
  initialAudioBlob: Blob | null;
  followUpAudioBlob: Blob | null;
  matchedTag: MatchedTag;
  audioQuality: AudioQuality;
  observations: ObservationPill[];
  retryCount: number;
  durationMs: number;
  timestamp: number;
  isDemo?: boolean;
}
