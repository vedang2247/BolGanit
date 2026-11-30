import {
  buildNeutralObservations,
  buildSpeechDeliveryMetrics,
} from '../audio/featureExtractor';
import { QUESTIONS } from '../data/questions';
import {
  checkInitialAnswer,
  matchMisconception,
} from '../engine/misconceptionMatcher';
import type {
  AudioQuality,
  Language,
  MatchedTag,
  ObservationPill,
  SpeechDeliveryMetrics,
} from '../types/models';

export type FlowPhase =
  | 'SPEAK_QUESTION'
  | 'READY_INITIAL'
  | 'LISTENING_INITIAL'
  | 'SPEAK_RETRY'
  | 'SPEAK_FOLLOW_UP'
  | 'READY_FOLLOW_UP'
  | 'LISTENING_FOLLOW_UP'
  | 'SAVING_AND_ADVANCING'
  | 'FINISHED_WAIT_PIN';

export type QuestionIndex = 0 | 1 | 2;

export interface FlowState {
  phase: FlowPhase;
  questionIndex: QuestionIndex;
  retryCount: number;
  retryTarget: 'initial' | 'follow_up';
  initialTranscript: string;
  followUpTranscript: string;
  interimTranscript: string;
  initialAudioBlob: Blob | null;
  followUpAudioBlob: Blob | null;
  matchedTag: MatchedTag | null;
  audioQuality: AudioQuality;
  observations: ObservationPill[];
  selfCorrected: boolean;
  onsetLatencyMs: number | null;
  midPauseCount: number;
  ambientNoiseDb: number | null;
  durationMs: number;
  deliveryMetrics: SpeechDeliveryMetrics;
  tooNoisyBanner: boolean;
  showTypedFallback: boolean;
}

export interface AnswerSubmissionPayload {
  transcript: string;
  lang?: Language;
  isLowConfidence?: boolean;
  audioBlob?: Blob | null;
  audioQuality?: AudioQuality;
  onsetLatencyMs?: number | null;
  midPauseCount?: number;
  ambientNoiseDb?: number | null;
  durationMs?: number;
}

export type FlowAction =
  | { type: 'QUESTION_SPOKEN' }
  | { type: 'REPLAY_QUESTION' }
  | { type: 'START_LISTENING' }
  | { type: 'INTERIM_TRANSCRIPT'; transcript: string }
  | { type: 'TOO_NOISY'; ambientNoiseDb?: number | null }
  | { type: 'SHOW_TYPED_FALLBACK' }
  | { type: 'INITIAL_ANSWER_RECEIVED'; payload: AnswerSubmissionPayload }
  | { type: 'RETRY_SPOKEN' }
  | { type: 'FOLLOW_UP_SPOKEN' }
  | { type: 'FOLLOW_UP_ANSWER_RECEIVED'; payload: AnswerSubmissionPayload }
  | { type: 'SAVED_AND_ADVANCE' }
  | { type: 'RESET_SESSION' };

const MAX_RETRIES = 2;

const CANONICAL_OBSERVATION_ORDER: readonly ObservationPill[] = [
  'Long pause before answering (>4s)',
  'Paused mid-answer',
  'Changed answer aloud',
  '2 retries needed',
  'Noisy room — verify audio',
];

function createPerQuestionReset(questionIndex: QuestionIndex): FlowState {
  return {
    phase: 'SPEAK_QUESTION',
    questionIndex,
    retryCount: 0,
    retryTarget: 'initial',
    initialTranscript: '',
    followUpTranscript: '',
    interimTranscript: '',
    initialAudioBlob: null,
    followUpAudioBlob: null,
    matchedTag: null,
    audioQuality: 'ok',
    observations: [],
    selfCorrected: false,
    onsetLatencyMs: null,
    midPauseCount: 0,
    ambientNoiseDb: null,
    durationMs: 0,
    deliveryMetrics: buildSpeechDeliveryMetrics({
      onsetLatencyMs: null,
      speakingDurationMs: 0,
      midPauseCount: 0,
      selfCorrected: false,
      retryCount: 0,
      ambientNoiseDb: null,
      audioQuality: 'ok',
    }),
    tooNoisyBanner: false,
    showTypedFallback: false,
  };
}

/** Creates the initial reducer state starting at Q1 (`questionIndex: 0`). */
export function createInitialFlowState(): FlowState {
  return createPerQuestionReset(0);
}

function combineAudioQuality(
  current: AudioQuality,
  incoming?: AudioQuality,
): AudioQuality {
  if (!incoming) {
    return current;
  }
  if (current === 'noisy' || incoming === 'noisy') {
    return 'noisy';
  }
  if (current === 'clipped' || incoming === 'clipped') {
    return 'clipped';
  }
  if (incoming === 'unavailable') {
    return current === 'ok' ? 'unavailable' : current;
  }
  return incoming;
}

function combineNullableMax(
  current: number | null,
  incoming?: number | null,
): number | null {
  if (incoming === undefined || incoming === null) {
    return current;
  }
  if (current === null) {
    return incoming;
  }
  return Math.max(current, incoming);
}

function mergeObservations(
  existing: readonly ObservationPill[],
  incoming: readonly ObservationPill[],
): ObservationPill[] {
  const combined = new Set<ObservationPill>([...existing, ...incoming]);
  return CANONICAL_OBSERVATION_ORDER.filter((pill) => combined.has(pill));
}

function accumulateTurnMetrics(
  state: FlowState,
  payload: AnswerSubmissionPayload,
  nextQuality: AudioQuality,
  nextSelfCorrected: boolean,
  nextRetryCount: number,
  nextDuration: number,
): {
  onsetLatencyMs: number | null;
  midPauseCount: number;
  ambientNoiseDb: number | null;
  observations: ObservationPill[];
  deliveryMetrics: SpeechDeliveryMetrics;
} {
  const onsetLatencyMs = combineNullableMax(
    state.onsetLatencyMs,
    payload.onsetLatencyMs,
  );
  const midPauseCount = state.midPauseCount + (payload.midPauseCount ?? 0);
  const ambientNoiseDb = combineNullableMax(
    state.ambientNoiseDb,
    payload.ambientNoiseDb,
  );
  const generated = buildNeutralObservations({
    onsetLatencyMs: payload.onsetLatencyMs ?? null,
    midPauseCount: payload.midPauseCount ?? 0,
    selfCorrected: nextSelfCorrected,
    retryCount: nextRetryCount,
    audioQuality: nextQuality,
  });
  const observations = mergeObservations(state.observations, generated);
  const deliveryMetrics = buildSpeechDeliveryMetrics({
    onsetLatencyMs,
    speakingDurationMs: nextDuration,
    midPauseCount,
    selfCorrected: nextSelfCorrected,
    retryCount: nextRetryCount,
    ambientNoiseDb,
    audioQuality: nextQuality,
  });

  return {
    onsetLatencyMs,
    midPauseCount,
    ambientNoiseDb,
    observations,
    deliveryMetrics,
  };
}

/**
 * Pure reducer enforcing the strict 6-step BolGanit interview state machine across Q1, Q2, and Q3.
 */
export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case 'RESET_SESSION':
      return createInitialFlowState();

    case 'QUESTION_SPOKEN':
      if (state.phase !== 'SPEAK_QUESTION') {
        return state;
      }
      return {
        ...state,
        phase: 'READY_INITIAL',
        tooNoisyBanner: false,
      };

    case 'REPLAY_QUESTION':
      if (state.phase !== 'READY_INITIAL') {
        return state;
      }
      return {
        ...state,
        phase: 'SPEAK_QUESTION',
        tooNoisyBanner: false,
      };

    case 'START_LISTENING':
      if (state.phase === 'READY_INITIAL') {
        return {
          ...state,
          phase: 'LISTENING_INITIAL',
          tooNoisyBanner: false,
          interimTranscript: '',
        };
      }
      if (state.phase === 'READY_FOLLOW_UP') {
        return {
          ...state,
          phase: 'LISTENING_FOLLOW_UP',
          tooNoisyBanner: false,
          interimTranscript: '',
        };
      }
      return state;

    case 'INTERIM_TRANSCRIPT':
      if (
        state.phase !== 'LISTENING_INITIAL' &&
        state.phase !== 'LISTENING_FOLLOW_UP'
      ) {
        return state;
      }
      return {
        ...state,
        interimTranscript: action.transcript,
      };

    case 'TOO_NOISY': {
      if (
        state.phase !== 'LISTENING_INITIAL' &&
        state.phase !== 'LISTENING_FOLLOW_UP'
      ) {
        return state;
      }

      const nextPhase =
        state.phase === 'LISTENING_INITIAL'
          ? 'READY_INITIAL'
          : 'READY_FOLLOW_UP';
      const nextAmbient = combineNullableMax(
        state.ambientNoiseDb,
        action.ambientNoiseDb,
      );
      const nextObservations = mergeObservations(state.observations, [
        'Noisy room — verify audio',
      ]);

      return {
        ...state,
        phase: nextPhase,
        tooNoisyBanner: true,
        audioQuality: 'noisy',
        ambientNoiseDb: nextAmbient,
        interimTranscript: '',
        observations: nextObservations,
        deliveryMetrics: buildSpeechDeliveryMetrics({
          onsetLatencyMs: state.onsetLatencyMs,
          speakingDurationMs: state.durationMs,
          midPauseCount: state.midPauseCount,
          selfCorrected: state.selfCorrected,
          retryCount: state.retryCount,
          ambientNoiseDb: nextAmbient,
          audioQuality: 'noisy',
        }),
      };
    }

    case 'SHOW_TYPED_FALLBACK': {
      const nextPhase =
        state.phase === 'LISTENING_INITIAL'
          ? 'READY_INITIAL'
          : state.phase === 'LISTENING_FOLLOW_UP'
            ? 'READY_FOLLOW_UP'
            : state.phase;
      return {
        ...state,
        phase: nextPhase,
        showTypedFallback: true,
        tooNoisyBanner: false,
        interimTranscript: '',
      };
    }

    case 'INITIAL_ANSWER_RECEIVED': {
      if (
        state.phase !== 'LISTENING_INITIAL' &&
        state.phase !== 'READY_INITIAL'
      ) {
        return state;
      }

      const { payload } = action;
      const trimmed = payload.transcript.trim();
      const questionId = QUESTIONS[state.questionIndex].id;
      const initialCheck = checkInitialAnswer(questionId, trimmed, payload.lang);
      const nextQuality = combineAudioQuality(
        state.audioQuality,
        payload.audioQuality,
      );
      const nextDuration = state.durationMs + (payload.durationMs ?? 0);
      const nextSelfCorrected =
        state.selfCorrected || initialCheck.selfCorrected;
      const nextInitialBlob =
        payload.audioBlob !== undefined
          ? payload.audioBlob
          : state.initialAudioBlob;

      const needsRetryOrUnclear =
        trimmed === '' ||
        initialCheck.finalNumber === null ||
        Boolean(payload.isLowConfidence);

      if (needsRetryOrUnclear) {
        if (state.retryCount < MAX_RETRIES) {
          const nextRetryCount = state.retryCount + 1;
          const metricsState = accumulateTurnMetrics(
            state,
            payload,
            nextQuality,
            nextSelfCorrected,
            nextRetryCount,
            nextDuration,
          );
          return {
            ...state,
            phase: 'SPEAK_RETRY',
            retryCount: nextRetryCount,
            retryTarget: 'initial',
            interimTranscript: '',
            initialAudioBlob: nextInitialBlob,
            audioQuality: nextQuality,
            selfCorrected: nextSelfCorrected,
            durationMs: nextDuration,
            ...metricsState,
          };
        }

        const metricsState = accumulateTurnMetrics(
          state,
          payload,
          nextQuality,
          nextSelfCorrected,
          state.retryCount,
          nextDuration,
        );
        return {
          ...state,
          phase: 'SAVING_AND_ADVANCING',
          initialTranscript: trimmed || state.initialTranscript,
          followUpTranscript: '',
          interimTranscript: '',
          initialAudioBlob: nextInitialBlob,
          followUpAudioBlob: null,
          matchedTag: 'Unclear, needs teacher',
          audioQuality: nextQuality,
          selfCorrected: nextSelfCorrected,
          durationMs: nextDuration,
          ...metricsState,
        };
      }

      const metricsState = accumulateTurnMetrics(
        state,
        payload,
        nextQuality,
        nextSelfCorrected,
        state.retryCount,
        nextDuration,
      );

      if (initialCheck.isExpected) {
        return {
          ...state,
          phase: 'SAVING_AND_ADVANCING',
          initialTranscript: trimmed,
          followUpTranscript: '',
          interimTranscript: '',
          initialAudioBlob: nextInitialBlob,
          followUpAudioBlob: null,
          matchedTag: 'Expected',
          audioQuality: nextQuality,
          selfCorrected: nextSelfCorrected,
          durationMs: nextDuration,
          ...metricsState,
        };
      }

      return {
        ...state,
        phase: 'SPEAK_FOLLOW_UP',
        initialTranscript: trimmed,
        interimTranscript: '',
        initialAudioBlob: nextInitialBlob,
        audioQuality: nextQuality,
        selfCorrected: nextSelfCorrected,
        durationMs: nextDuration,
        ...metricsState,
      };
    }

    case 'RETRY_SPOKEN':
      if (state.phase !== 'SPEAK_RETRY') {
        return state;
      }
      return {
        ...state,
        phase:
          state.retryTarget === 'follow_up'
            ? 'READY_FOLLOW_UP'
            : 'READY_INITIAL',
        tooNoisyBanner: false,
      };

    case 'FOLLOW_UP_SPOKEN':
      if (state.phase !== 'SPEAK_FOLLOW_UP') {
        return state;
      }
      return {
        ...state,
        phase: 'READY_FOLLOW_UP',
        tooNoisyBanner: false,
      };

    case 'FOLLOW_UP_ANSWER_RECEIVED': {
      if (
        state.phase !== 'LISTENING_FOLLOW_UP' &&
        state.phase !== 'READY_FOLLOW_UP'
      ) {
        return state;
      }

      const { payload } = action;
      const trimmed = payload.transcript.trim();
      const nextQuality = combineAudioQuality(
        state.audioQuality,
        payload.audioQuality,
      );
      const nextDuration = state.durationMs + (payload.durationMs ?? 0);
      const nextFollowUpBlob =
        payload.audioBlob !== undefined
          ? payload.audioBlob
          : state.followUpAudioBlob;

      const isEmptyOrLowConfidence =
        trimmed === '' || Boolean(payload.isLowConfidence);

      if (isEmptyOrLowConfidence && state.retryCount < MAX_RETRIES) {
        const nextRetryCount = state.retryCount + 1;
        const metricsState = accumulateTurnMetrics(
          state,
          payload,
          nextQuality,
          state.selfCorrected,
          nextRetryCount,
          nextDuration,
        );
        return {
          ...state,
          phase: 'SPEAK_RETRY',
          retryCount: nextRetryCount,
          retryTarget: 'follow_up',
          interimTranscript: '',
          followUpAudioBlob: nextFollowUpBlob,
          audioQuality: nextQuality,
          durationMs: nextDuration,
          ...metricsState,
        };
      }

      const questionId = QUESTIONS[state.questionIndex].id;
      const matchResult = matchMisconception(
        questionId,
        state.initialTranscript,
        trimmed,
        payload.lang,
      );
      const nextSelfCorrected =
        state.selfCorrected || matchResult.selfCorrected;
      const metricsState = accumulateTurnMetrics(
        state,
        payload,
        nextQuality,
        nextSelfCorrected,
        state.retryCount,
        nextDuration,
      );

      return {
        ...state,
        phase: 'SAVING_AND_ADVANCING',
        followUpTranscript: trimmed,
        interimTranscript: '',
        followUpAudioBlob: nextFollowUpBlob,
        matchedTag: matchResult.tag,
        audioQuality: nextQuality,
        selfCorrected: nextSelfCorrected,
        durationMs: nextDuration,
        ...metricsState,
      };
    }

    case 'SAVED_AND_ADVANCE':
      if (state.phase !== 'SAVING_AND_ADVANCING') {
        return state;
      }
      if (state.questionIndex < 2) {
        return createPerQuestionReset((state.questionIndex + 1) as QuestionIndex);
      }
      return {
        ...state,
        phase: 'FINISHED_WAIT_PIN',
      };
  }
}
