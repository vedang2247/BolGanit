/** Supported child interview languages across 7 Indian regional scripts and English. */
export type Language = 'mr' | 'hi' | 'en' | 'ta' | 'te' | 'or' | 'bn' | 'gu';

/** Ordered diagnostic math items presented during a child session. */
export type QuestionId = 'Q1' | 'Q2' | 'Q3';

/** All prompt slots required for every registered language. */
export type PromptKey = QuestionId | 'followUp' | 'retry' | 'finish';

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

/** High-level observable speech delivery summary for a child's response. */
export type DeliverySummary =
  | 'Steady delivery'
  | 'Hesitant / needed extra time'
  | 'Noisy or unclear audio';

/** Observable acoustic and pacing metrics attached to each stored response. */
export interface SpeechDeliveryMetrics {
  onsetLatencyMs: number | null;
  speakingDurationMs: number;
  midPauseCount: number;
  selfCorrected: boolean;
  retryCount: number;
  ambientNoiseDb: number | null;
  audioQuality: AudioQuality;
  deliverySummary: DeliverySummary;
}

/** Bilingual spoken prompt text: native script for regional TTS, Roman for `en-IN` fallback. */
export interface SpokenPrompt {
  native: string;
  roman: string;
}

/** Modular language registry entry driving TTS, STT, Setup pills, and Child prompts. */
export interface LanguageConfig {
  code: Language;
  label: string;
  nativeLabel: string;
  bcp47: string;
  prompts: Record<PromptKey, SpokenPrompt>;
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
  deliveryMetrics: SpeechDeliveryMetrics;
  timestamp: number;
  isDemo?: boolean;
}
