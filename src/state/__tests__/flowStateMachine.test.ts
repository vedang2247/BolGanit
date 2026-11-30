import { describe, expect, it } from 'vitest';
import {
  createInitialFlowState,
  flowReducer,
  type FlowAction,
  type FlowState,
} from '../flowStateMachine';

function applyActions(
  initial: FlowState,
  actions: readonly FlowAction[],
): FlowState {
  return actions.reduce((state, action) => flowReducer(state, action), initial);
}

describe('flowStateMachine', () => {
  it('skips follow-up on an expected initial answer and advances cleanly', () => {
    let state = createInitialFlowState();
    expect(state.phase).toBe('SPEAK_QUESTION');
    expect(state.questionIndex).toBe(0);

    state = applyActions(state, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'START_LISTENING' },
      {
        type: 'INITIAL_ANSWER_RECEIVED',
        payload: { transcript: 'पंचवीस', durationMs: 3200 },
      },
    ]);

    expect(state.phase).toBe('SAVING_AND_ADVANCING');
    expect(state.matchedTag).toBe('Expected');
    expect(state.followUpTranscript).toBe('');
    expect(state.followUpAudioBlob).toBeNull();

    state = flowReducer(state, { type: 'SAVED_AND_ADVANCE' });
    expect(state.phase).toBe('SPEAK_QUESTION');
    expect(state.questionIndex).toBe(1);
    expect(state.retryCount).toBe(0);
    expect(state.initialTranscript).toBe('');
  });

  it('triggers exactly one follow-up on a non-expected answer and matches misconception', () => {
    let state = createInitialFlowState();

    state = applyActions(state, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'START_LISTENING' },
      {
        type: 'INITIAL_ANSWER_RECEIVED',
        payload: { transcript: '35', durationMs: 4000 },
      },
    ]);

    expect(state.phase).toBe('SPEAK_FOLLOW_UP');
    expect(state.initialTranscript).toBe('35');

    state = applyActions(state, [
      { type: 'FOLLOW_UP_SPOKEN' },
      { type: 'START_LISTENING' },
      {
        type: 'FOLLOW_UP_ANSWER_RECEIVED',
        payload: {
          transcript:
            'chaar madhun ek gele, teen rahile. Sat madhun don gele, paach rahile',
          durationMs: 6500,
        },
      },
    ]);

    expect(state.phase).toBe('SAVING_AND_ADVANCING');
    expect(state.matchedTag).toBe('subtracted smaller from bigger');
    expect(state.durationMs).toBe(10500);
  });

  it('does not retry a non-empty non-numeric follow-up such as "mala mahit nahi"', () => {
    let state = createInitialFlowState();

    state = applyActions(state, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'START_LISTENING' },
      { type: 'INITIAL_ANSWER_RECEIVED', payload: { transcript: '35' } },
      { type: 'FOLLOW_UP_SPOKEN' },
      { type: 'START_LISTENING' },
      {
        type: 'FOLLOW_UP_ANSWER_RECEIVED',
        payload: { transcript: 'mala mahit nahi' },
      },
    ]);

    expect(state.phase).toBe('SAVING_AND_ADVANCING');
    expect(state.retryCount).toBe(0);
    expect(state.matchedTag).toBe('subtracted smaller from bigger');
  });

  it('exhausting 2 retries on initial answer saves "Unclear, needs teacher" and advances', () => {
    let state = createInitialFlowState();

    state = applyActions(state, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'START_LISTENING' },
      // Attempt 1 (empty) -> retryCount = 1
      { type: 'INITIAL_ANSWER_RECEIVED', payload: { transcript: '' } },
    ]);
    expect(state.phase).toBe('SPEAK_RETRY');
    expect(state.retryCount).toBe(1);

    state = applyActions(state, [
      { type: 'RETRY_SPOKEN' },
      { type: 'START_LISTENING' },
      // Attempt 2 (no number) -> retryCount = 2
      {
        type: 'INITIAL_ANSWER_RECEIVED',
        payload: { transcript: 'umm pata nahi' },
      },
    ]);
    expect(state.phase).toBe('SPEAK_RETRY');
    expect(state.retryCount).toBe(2);

    state = applyActions(state, [
      { type: 'RETRY_SPOKEN' },
      { type: 'START_LISTENING' },
      // Attempt 3 (low confidence) -> retryCount already 2 -> Unclear, needs teacher
      {
        type: 'INITIAL_ANSWER_RECEIVED',
        payload: { transcript: '25', isLowConfidence: true },
      },
    ]);
    expect(state.phase).toBe('SAVING_AND_ADVANCING');
    expect(state.matchedTag).toBe('Unclear, needs teacher');
    expect(state.observations).toContain('2 retries needed');

    state = flowReducer(state, { type: 'SAVED_AND_ADVANCE' });
    expect(state.phase).toBe('SPEAK_QUESTION');
    expect(state.questionIndex).toBe(1);
    expect(state.retryCount).toBe(0);
  });

  it('retries back to READY_FOLLOW_UP when follow-up receives empty/low-confidence input', () => {
    let state = createInitialFlowState();

    state = applyActions(state, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'START_LISTENING' },
      { type: 'INITIAL_ANSWER_RECEIVED', payload: { transcript: '43' } },
      { type: 'FOLLOW_UP_SPOKEN' },
      { type: 'START_LISTENING' },
      {
        type: 'FOLLOW_UP_ANSWER_RECEIVED',
        payload: { transcript: '', isLowConfidence: true },
      },
    ]);

    expect(state.phase).toBe('SPEAK_RETRY');
    expect(state.retryCount).toBe(1);
    expect(state.retryTarget).toBe('follow_up');

    state = flowReducer(state, { type: 'RETRY_SPOKEN' });
    expect(state.phase).toBe('READY_FOLLOW_UP');

    // Second retry also exhausted -> proceeds to matchMisconception
    state = applyActions(state, [
      { type: 'START_LISTENING' },
      { type: 'FOLLOW_UP_ANSWER_RECEIVED', payload: { transcript: '' } },
      { type: 'RETRY_SPOKEN' },
      { type: 'START_LISTENING' },
      {
        type: 'FOLLOW_UP_ANSWER_RECEIVED',
        payload: { transcript: '', isLowConfidence: true },
      },
    ]);

    expect(state.phase).toBe('SAVING_AND_ADVANCING');
    expect(state.retryCount).toBe(2);
    expect(state.observations).toContain('2 retries needed');
  });

  it('advances Q1 -> Q2 -> Q3 and ends in FINISHED_WAIT_PIN after Q3', () => {
    let state = createInitialFlowState();

    // Q1
    state = applyActions(state, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'START_LISTENING' },
      { type: 'INITIAL_ANSWER_RECEIVED', payload: { transcript: '25' } },
      { type: 'SAVED_AND_ADVANCE' },
    ]);
    expect(state.questionIndex).toBe(1);
    expect(state.phase).toBe('SPEAK_QUESTION');

    // Q2
    state = applyActions(state, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'START_LISTENING' },
      { type: 'INITIAL_ANSWER_RECEIVED', payload: { transcript: '53' } },
      { type: 'SAVED_AND_ADVANCE' },
    ]);
    expect(state.questionIndex).toBe(2);
    expect(state.phase).toBe('SPEAK_QUESTION');

    // Q3
    state = applyActions(state, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'START_LISTENING' },
      { type: 'INITIAL_ANSWER_RECEIVED', payload: { transcript: 'teen' } },
    ]);
    expect(state.phase).toBe('SPEAK_FOLLOW_UP');

    state = applyActions(state, [
      { type: 'FOLLOW_UP_SPOKEN' },
      { type: 'START_LISTENING' },
      {
        type: 'FOLLOW_UP_ANSWER_RECEIVED',
        payload: { transcript: 'shevatcha akda teen aahe' },
      },
    ]);
    expect(state.phase).toBe('SAVING_AND_ADVANCING');
    expect(state.matchedTag).toBe('read ones digit');

    state = flowReducer(state, { type: 'SAVED_AND_ADVANCE' });
    expect(state.phase).toBe('FINISHED_WAIT_PIN');
    expect(state.questionIndex).toBe(2);
  });

  it('handles TOO_NOISY and SHOW_TYPED_FALLBACK without breaking question flow', () => {
    let state = createInitialFlowState();
    state = applyActions(state, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'START_LISTENING' },
      { type: 'TOO_NOISY' },
    ]);

    expect(state.phase).toBe('READY_INITIAL');
    expect(state.tooNoisyBanner).toBe(true);
    expect(state.audioQuality).toBe('noisy');
    expect(state.observations).toContain('Noisy room — verify audio');

    state = applyActions(state, [
      { type: 'START_LISTENING' },
      { type: 'SHOW_TYPED_FALLBACK' },
    ]);
    expect(state.phase).toBe('READY_INITIAL');
    expect(state.showTypedFallback).toBe(true);
    expect(state.tooNoisyBanner).toBe(false);

    state = flowReducer(state, {
      type: 'INITIAL_ANSWER_RECEIVED',
      payload: { transcript: '25', audioQuality: 'unavailable' },
    });
    expect(state.phase).toBe('SAVING_AND_ADVANCING');
    expect(state.matchedTag).toBe('Expected');
    expect(state.audioQuality).toBe('noisy');
    expect(state.deliveryMetrics.deliverySummary).toBe('Noisy or unclear audio');
  });

  it('populates SpeechDeliveryMetrics accurately for voice turns and pure typed fallback turns', () => {
    // Voice turn with pause and slow onset latency
    let voiceState = createInitialFlowState();
    voiceState = applyActions(voiceState, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'START_LISTENING' },
      {
        type: 'INITIAL_ANSWER_RECEIVED',
        payload: {
          transcript: '35',
          lang: 'mr',
          audioQuality: 'ok',
          onsetLatencyMs: 4350,
          midPauseCount: 1,
          ambientNoiseDb: -45.2,
          durationMs: 4100,
        },
      },
      { type: 'FOLLOW_UP_SPOKEN' },
      { type: 'START_LISTENING' },
      {
        type: 'FOLLOW_UP_ANSWER_RECEIVED',
        payload: {
          transcript: 'sat madhun don paach char madhun ek teen',
          lang: 'mr',
          audioQuality: 'ok',
          onsetLatencyMs: 900,
          midPauseCount: 1,
          ambientNoiseDb: -44.8,
          durationMs: 5200,
        },
      },
    ]);

    expect(voiceState.deliveryMetrics).toEqual({
      onsetLatencyMs: 4350,
      speakingDurationMs: 9300,
      midPauseCount: 2,
      selfCorrected: false,
      retryCount: 0,
      ambientNoiseDb: -44.8,
      audioQuality: 'ok',
      deliverySummary: 'Hesitant / needed extra time',
    });

    // Typed fallback turn: steady when clean, hesitant when self-corrected
    let typedSteady = createInitialFlowState();
    typedSteady = applyActions(typedSteady, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'SHOW_TYPED_FALLBACK' },
      {
        type: 'INITIAL_ANSWER_RECEIVED',
        payload: {
          transcript: '25',
          lang: 'ta',
          audioBlob: null,
          audioQuality: 'unavailable',
          onsetLatencyMs: null,
          midPauseCount: 0,
          ambientNoiseDb: null,
          durationMs: 0,
        },
      },
    ]);
    expect(typedSteady.deliveryMetrics).toEqual({
      onsetLatencyMs: null,
      speakingDurationMs: 0,
      midPauseCount: 0,
      selfCorrected: false,
      retryCount: 0,
      ambientNoiseDb: null,
      audioQuality: 'unavailable',
      deliverySummary: 'Steady delivery',
    });

    let typedSelfCorrected = createInitialFlowState();
    typedSelfCorrected = applyActions(typedSelfCorrected, [
      { type: 'QUESTION_SPOKEN' },
      { type: 'SHOW_TYPED_FALLBACK' },
      {
        type: 'INITIAL_ANSWER_RECEIVED',
        payload: {
          transcript: '35 illai 25',
          lang: 'ta',
          audioBlob: null,
          audioQuality: 'unavailable',
          onsetLatencyMs: null,
          midPauseCount: 0,
          ambientNoiseDb: null,
          durationMs: 0,
        },
      },
    ]);
    expect(typedSelfCorrected.deliveryMetrics).toEqual({
      onsetLatencyMs: null,
      speakingDurationMs: 0,
      midPauseCount: 0,
      selfCorrected: true,
      retryCount: 0,
      ambientNoiseDb: null,
      audioQuality: 'unavailable',
      deliverySummary: 'Hesitant / needed extra time',
    });
  });
});
