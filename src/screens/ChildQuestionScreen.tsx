import {
  AlertCircle,
  CheckCircle2,
  Keyboard,
  Lock,
  Mic,
  Square,
  Volume2,
} from 'lucide-react';
import { useEffect, useReducer, useRef, useState } from 'react';
import {
  AudioCaptureController,
  type AudioCaptureResult,
} from '../audio/audioCapture';
import { getLanguageConfig } from '../data/languages';
import { QUESTIONS } from '../data/questions';
import {
  createRecognizerSession,
  isSpeechRecognitionSupported,
  type RecognizerSession,
} from '../speech/recognizerWrapper';
import {
  playSoftChime,
  speakPrompt,
  stopSpeaking,
} from '../speech/ttsWrapper';
import {
  createInitialFlowState,
  flowReducer,
} from '../state/flowStateMachine';
import { saveRecord } from '../storage/db';
import type { ChildQuestionRecord, Language } from '../types/models';

export interface ChildQuestionScreenProps {
  rollNumber: string;
  language: Language;
  onUnlockTeacher: (completedRollNumber?: string) => void;
  onRecordSaved?: () => void;
}

const MAX_LISTEN_MS = 15000;
const COUNTDOWN_TICK_MS = 100;

function createSessionPrefix(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Distraction-free child interview screen driving the 3-question voice-first
 * assessment with live acoustic monitoring, Android safeguards, and typed fallback.
 */
export function ChildQuestionScreen({
  rollNumber,
  language,
  onUnlockTeacher,
  onRecordSaved,
}: ChildQuestionScreenProps) {
  const [state, dispatch] = useReducer(
    flowReducer,
    undefined,
    createInitialFlowState,
  );
  const [remainingMs, setRemainingMs] = useState(MAX_LISTEN_MS);
  const [manualTypedQuestionIndex, setManualTypedQuestionIndex] = useState<
    number | null
  >(null);
  const [typedText, setTypedText] = useState('');
  const [micErrorNote, setMicErrorNote] = useState<string | null>(null);

  const sessionIdRef = useRef<string>(createSessionPrefix());
  const listenTokenRef = useRef(0);
  const captureRef = useRef<AudioCaptureController | null>(null);
  const recognizerRef = useRef<RecognizerSession | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const latestInterimRef = useRef('');
  const finalizingRef = useRef(false);
  const conflictRetriedRef = useRef(false);
  const pendingFinalResolverRef = useRef<
    ((result: { transcript: string; isLowConfidence: boolean }) => void) | null
  >(null);
  const onRecordSavedRef = useRef(onRecordSaved);

  useEffect(() => {
    onRecordSavedRef.current = onRecordSaved;
  }, [onRecordSaved]);

  const currentQuestion = QUESTIONS[state.questionIndex];
  const isListening =
    state.phase === 'LISTENING_INITIAL' ||
    state.phase === 'LISTENING_FOLLOW_UP';
  const isSpeaking =
    state.phase === 'SPEAK_QUESTION' ||
    state.phase === 'SPEAK_FOLLOW_UP' ||
    state.phase === 'SPEAK_RETRY';
  const isFollowUpStage =
    state.phase === 'SPEAK_FOLLOW_UP' ||
    state.phase === 'READY_FOLLOW_UP' ||
    state.phase === 'LISTENING_FOLLOW_UP' ||
    (state.phase === 'SPEAK_RETRY' && state.retryTarget === 'follow_up');

  const clearCountdownTimer = () => {
    if (countdownTimerRef.current !== null) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  };

  const teardownActiveListening = async (): Promise<
    AudioCaptureResult | undefined
  > => {
    listenTokenRef.current += 1;
    clearCountdownTimer();
    pendingFinalResolverRef.current = null;

    const recognizer = recognizerRef.current;
    recognizerRef.current = null;
    recognizer?.stop();

    const capture = captureRef.current;
    captureRef.current = null;
    if (capture) {
      return capture.stop();
    }
    return undefined;
  };

  // Unmount cleanup
  useEffect(() => {
    return () => {
      stopSpeaking();
      clearCountdownTimer();
      recognizerRef.current?.stop();
      recognizerRef.current = null;
      void captureRef.current?.stop();
      captureRef.current = null;
    };
  }, []);

  // Automatic spoken prompt orchestration for speaking & finish phases
  useEffect(() => {
    let cancelled = false;

    if (state.phase === 'SPEAK_QUESTION') {
      void speakPrompt(currentQuestion.id, language).then(() => {
        if (!cancelled) {
          dispatch({ type: 'QUESTION_SPOKEN' });
        }
      });
    } else if (state.phase === 'SPEAK_FOLLOW_UP') {
      void speakPrompt('followUp', language).then(() => {
        if (!cancelled) {
          dispatch({ type: 'FOLLOW_UP_SPOKEN' });
        }
      });
    } else if (state.phase === 'SPEAK_RETRY') {
      void speakPrompt('retry', language).then(() => {
        if (!cancelled) {
          dispatch({ type: 'RETRY_SPOKEN' });
        }
      });
    } else if (state.phase === 'FINISHED_WAIT_PIN') {
      playSoftChime();
      void speakPrompt('finish', language);
    }

    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [state.phase, currentQuestion.id, language]);

  // Persist record locally when entering SAVING_AND_ADVANCING
  useEffect(() => {
    if (state.phase !== 'SAVING_AND_ADVANCING') {
      return;
    }

    let cancelled = false;

    const record: ChildQuestionRecord = {
      id: `${sessionIdRef.current}-${currentQuestion.id}`,
      rollNumber,
      language,
      questionId: currentQuestion.id,
      initialTranscript: state.initialTranscript,
      followUpTranscript: state.followUpTranscript,
      initialAudioBlob: state.initialAudioBlob,
      followUpAudioBlob: state.followUpAudioBlob,
      matchedTag: state.matchedTag ?? 'Unclear, needs teacher',
      audioQuality: state.audioQuality,
      observations: state.observations,
      retryCount: state.retryCount,
      durationMs: state.durationMs,
      deliveryMetrics: state.deliveryMetrics,
      timestamp: Date.now(),
    };

    void saveRecord(record).then(() => {
      if (!cancelled) {
        setTypedText('');
        setMicErrorNote(null);
        onRecordSavedRef.current?.();
        dispatch({ type: 'SAVED_AND_ADVANCE' });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    state.phase,
    currentQuestion.id,
    rollNumber,
    language,
    state.initialTranscript,
    state.followUpTranscript,
    state.initialAudioBlob,
    state.followUpAudioBlob,
    state.matchedTag,
    state.audioQuality,
    state.observations,
    state.retryCount,
    state.durationMs,
    state.deliveryMetrics,
  ]);

  const dispatchAnswer = (
    stage: 'initial' | 'follow_up',
    transcript: string,
    isLowConfidence: boolean,
    captureResult?: AudioCaptureResult,
  ) => {
    const payload = {
      transcript,
      lang: language,
      isLowConfidence,
      audioBlob: captureResult ? captureResult.audioBlob : null,
      audioQuality: captureResult ? captureResult.audioQuality : 'unavailable',
      onsetLatencyMs: captureResult ? captureResult.onsetLatencyMs : null,
      midPauseCount: captureResult ? captureResult.midPauseCount : 0,
      ambientNoiseDb: captureResult ? captureResult.ambientNoiseDb : null,
      durationMs: captureResult ? captureResult.durationMs : 0,
    };

    setTypedText('');

    if (stage === 'initial') {
      dispatch({ type: 'INITIAL_ANSWER_RECEIVED', payload });
    } else {
      dispatch({ type: 'FOLLOW_UP_ANSWER_RECEIVED', payload });
    }
  };

  const finalizeListening = async (
    token: number,
    stage: 'initial' | 'follow_up',
    overrideResult?: { transcript: string; isLowConfidence: boolean },
  ) => {
    if (token !== listenTokenRef.current || finalizingRef.current) {
      return;
    }
    finalizingRef.current = true;
    clearCountdownTimer();

    const capture = captureRef.current;
    captureRef.current = null;
    const capturePromise = capture ? capture.stop() : Promise.resolve(undefined);

    let finalOutcome = overrideResult;
    if (!finalOutcome) {
      const recognizer = recognizerRef.current;
      if (recognizer) {
        finalOutcome = await new Promise<{
          transcript: string;
          isLowConfidence: boolean;
        }>((resolve) => {
          let settled = false;
          const finishWait = (val: {
            transcript: string;
            isLowConfidence: boolean;
          }) => {
            if (settled) {
              return;
            }
            settled = true;
            clearTimeout(waitTimer);
            pendingFinalResolverRef.current = null;
            resolve(val);
          };

          pendingFinalResolverRef.current = finishWait;
          const waitTimer = setTimeout(() => {
            finishWait({
              transcript: latestInterimRef.current,
              isLowConfidence: false,
            });
          }, 550);

          recognizer.stop();
        });
      } else {
        finalOutcome = {
          transcript: latestInterimRef.current,
          isLowConfidence: false,
        };
      }
    } else {
      recognizerRef.current?.stop();
    }

    recognizerRef.current = null;
    const captureResult = await capturePromise;

    if (token !== listenTokenRef.current) {
      return;
    }

    dispatchAnswer(
      stage,
      finalOutcome.transcript,
      finalOutcome.isLowConfidence,
      captureResult,
    );
  };

  const startRecognizerForStage = (
    token: number,
    stage: 'initial' | 'follow_up',
  ) => {
    const session = createRecognizerSession({
      lang: language,
      onInterim: (transcript) => {
        if (token !== listenTokenRef.current) {
          return;
        }
        latestInterimRef.current = transcript;
        dispatch({ type: 'INTERIM_TRANSCRIPT', transcript });
      },
      onFinal: (result) => {
        if (token !== listenTokenRef.current) {
          return;
        }
        if (pendingFinalResolverRef.current) {
          pendingFinalResolverRef.current({
            transcript: result.transcript,
            isLowConfidence: result.isLowConfidence,
          });
          return;
        }
        void finalizeListening(token, stage, {
          transcript: result.transcript,
          isLowConfidence: result.isLowConfidence,
        });
      },
      onError: (errorType) => {
        if (token !== listenTokenRef.current) {
          return;
        }

        if (errorType === 'AUDIO_CONFLICT' && !conflictRetriedRef.current) {
          conflictRetriedRef.current = true;
          captureRef.current?.disableMediaRecorder();
          startRecognizerForStage(token, stage);
          return;
        }

        if (errorType === 'NO_SPEECH') {
          if (pendingFinalResolverRef.current) {
            pendingFinalResolverRef.current({
              transcript: latestInterimRef.current,
              isLowConfidence: false,
            });
            return;
          }
          void finalizeListening(token, stage, {
            transcript: latestInterimRef.current,
            isLowConfidence: false,
          });
          return;
        }

        // FALLBACK_TO_TYPE or repeated AUDIO_CONFLICT
        void teardownActiveListening().then(() => {
          setMicErrorNote(
            'Voice typing unavailable here — please type the response below.',
          );
          dispatch({ type: 'SHOW_TYPED_FALLBACK' });
        });
      },
    });

    recognizerRef.current = session;
    session.start();
  };

  const handleStartListening = async () => {
    if (state.phase !== 'READY_INITIAL' && state.phase !== 'READY_FOLLOW_UP') {
      return;
    }

    stopSpeaking();
    setMicErrorNote(null);

    if (!isSpeechRecognitionSupported()) {
      dispatch({ type: 'SHOW_TYPED_FALLBACK' });
      return;
    }

    const stage: 'initial' | 'follow_up' =
      state.phase === 'READY_INITIAL' ? 'initial' : 'follow_up';

    const token = listenTokenRef.current + 1;
    listenTokenRef.current = token;
    finalizingRef.current = false;
    conflictRetriedRef.current = false;
    latestInterimRef.current = '';
    pendingFinalResolverRef.current = null;

    setRemainingMs(MAX_LISTEN_MS);
    dispatch({ type: 'START_LISTENING' });

    const capture = new AudioCaptureController({
      onTooNoisy: () => {
        if (token !== listenTokenRef.current) {
          return;
        }
        void teardownActiveListening().then((captureResult) => {
          dispatch({
            type: 'TOO_NOISY',
            ambientNoiseDb: captureResult?.ambientNoiseDb ?? null,
          });
        });
      },
      onAutoStop: () => {
        void finalizeListening(token, stage);
      },
    });
    captureRef.current = capture;

    try {
      await capture.start();
    } catch {
      if (token !== listenTokenRef.current) {
        return;
      }
      captureRef.current = null;
      setMicErrorNote('Microphone unavailable — type the child response below.');
      dispatch({ type: 'SHOW_TYPED_FALLBACK' });
      return;
    }

    if (token !== listenTokenRef.current) {
      await capture.stop();
      return;
    }

    const startedAt = Date.now();
    clearCountdownTimer();
    countdownTimerRef.current = setInterval(() => {
      const left = Math.max(0, MAX_LISTEN_MS - (Date.now() - startedAt));
      setRemainingMs(left);
      if (left <= 0) {
        clearCountdownTimer();
      }
    }, COUNTDOWN_TICK_MS);

    startRecognizerForStage(token, stage);
  };

  const handleMicButtonClick = () => {
    if (isListening) {
      const stage: 'initial' | 'follow_up' =
        state.phase === 'LISTENING_INITIAL' ? 'initial' : 'follow_up';
      void finalizeListening(listenTokenRef.current, stage);
      return;
    }

    if (state.phase === 'READY_INITIAL' || state.phase === 'READY_FOLLOW_UP') {
      void handleStartListening();
    }
  };

  const handleReplay = () => {
    if (state.phase === 'READY_INITIAL') {
      dispatch({ type: 'REPLAY_QUESTION' });
      return;
    }
    if (state.phase === 'READY_FOLLOW_UP') {
      void speakPrompt('followUp', language);
    }
  };

  const handleTypedSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = typedText.trim();
    if (!trimmed) {
      return;
    }

    const stage: 'initial' | 'follow_up' =
      state.phase === 'READY_FOLLOW_UP' || state.phase === 'LISTENING_FOLLOW_UP'
        ? 'follow_up'
        : 'initial';

    await teardownActiveListening();
    dispatchAnswer(stage, trimmed, false);
  };

  const handleLockClick = () => {
    stopSpeaking();
    void teardownActiveListening();
    onUnlockTeacher(
      state.phase === 'FINISHED_WAIT_PIN' ? rollNumber : undefined,
    );
  };

  const handleTryAgainAfterNoise = () => {
    void handleStartListening();
  };

  if (state.phase === 'FINISHED_WAIT_PIN') {
    return (
      <main className="relative min-h-screen w-full bg-emerald-50/60 text-slate-900 flex flex-col items-center justify-center px-5 py-8">
        <button
          type="button"
          onClick={handleLockClick}
          aria-label="Unlock Teacher Mode"
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-slate-500 shadow-sm hover:text-slate-800"
        >
          <Lock className="h-5 w-5" aria-hidden="true" />
        </button>

        <section className="w-full max-w-md md:max-w-lg rounded-3xl border border-emerald-200 bg-white p-8 md:p-10 text-center shadow-md space-y-6">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-12 w-12" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-slate-900">
              Hand the phone back to your teacher
            </h1>
            <p className="text-base font-medium text-slate-600">
              {getLanguageConfig(language).prompts.finish.native}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLockClick}
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-4 text-base font-bold text-white shadow-sm transition-colors hover:bg-indigo-700 active:bg-indigo-800"
          >
            <Lock className="h-5 w-5" aria-hidden="true" />
            Unlock Teacher Mode
          </button>
        </section>
      </main>
    );
  }

  const countdownPct = Math.max(
    0,
    Math.min(100, (remainingMs / MAX_LISTEN_MS) * 100),
  );
  const countdownSec = Math.ceil(remainingMs / 1000);
  const canInteractWithMic =
    state.phase === 'READY_INITIAL' ||
    state.phase === 'READY_FOLLOW_UP' ||
    isListening;
  const canTypeFallback =
    state.phase === 'READY_INITIAL' ||
    state.phase === 'READY_FOLLOW_UP' ||
    isListening;

  const langPrompts = getLanguageConfig(language).prompts;
  const activePromptText =
    state.phase === 'SPEAK_RETRY'
      ? langPrompts.retry.native
      : isFollowUpStage
        ? langPrompts.followUp.native
        : langPrompts[currentQuestion.id].native;

  const statusLabel =
    state.phase === 'SPEAK_QUESTION'
      ? 'Listen carefully…'
      : state.phase === 'SPEAK_FOLLOW_UP'
        ? 'One quick question…'
        : state.phase === 'SPEAK_RETRY'
          ? 'Please say it once more…'
          : state.phase === 'SAVING_AND_ADVANCING'
            ? 'Saving…'
            : isListening
              ? 'Listening — tap to stop'
              : 'Tap the mic and speak';

  return (
    <main className="relative min-h-screen w-full bg-gradient-to-b from-amber-50/60 via-stone-50 to-stone-100/80 text-slate-900 flex flex-col items-center px-4 py-5 md:px-8 md:py-8">
      <header className="w-full max-w-md md:max-w-2xl flex items-center justify-between">
        <div
          className="flex items-center gap-2.5"
          aria-label={`Question ${state.questionIndex + 1} of 3`}
        >
          {QUESTIONS.map((q, idx) => {
            const isCompleted = idx < state.questionIndex;
            const isCurrent = idx === state.questionIndex;
            return (
              <span
                key={q.id}
                className={`flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                  isCurrent
                    ? 'bg-indigo-600 text-white shadow-sm ring-4 ring-indigo-100'
                    : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-stone-200 text-stone-600'
                }`}
              >
                {idx + 1}
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleLockClick}
          aria-label="Teacher PIN exit"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 bg-white text-slate-500 shadow-sm hover:text-slate-800"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <div className="mt-5 md:mt-8 w-full max-w-md md:max-w-2xl flex-1 flex flex-col items-center justify-between md:justify-center gap-5 md:gap-8 pb-4">
        <section className="w-full rounded-3xl border border-stone-200 bg-white px-6 py-8 md:px-10 md:py-11 text-center shadow-sm">
          <div
            className="text-6xl font-black tracking-tight text-slate-900 tabular-nums sm:text-7xl md:text-8xl"
            aria-label={currentQuestion.displayText}
          >
            {currentQuestion.displayText}
          </div>

          <p className="mt-4 md:mt-5 text-base md:text-xl font-medium text-slate-700 leading-relaxed">
            {activePromptText}
          </p>

          <button
            type="button"
            disabled={
              state.phase !== 'READY_INITIAL' &&
              state.phase !== 'READY_FOLLOW_UP'
            }
            onClick={handleReplay}
            className="mt-5 md:mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-5 py-2 text-sm md:text-base font-bold text-indigo-700 transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            Replay Question
          </button>
        </section>

        {state.tooNoisyBanner && (
          <div
            role="alert"
            className="w-full rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-sm flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle
                className="h-5 w-5 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              <span className="text-sm font-bold">
                Too noisy, try a quieter corner
              </span>
            </div>
            <button
              type="button"
              onClick={handleTryAgainAfterNoise}
              className="min-h-[40px] shrink-0 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
            >
              Try Again
            </button>
          </div>
        )}

        <section className="w-full flex flex-col items-center gap-3">
          <p className="text-sm md:text-base font-semibold text-slate-600">
            {statusLabel}
          </p>

          <div className="relative flex items-center justify-center">
            {isListening && (
              <span
                aria-hidden="true"
                className="absolute h-32 w-32 md:h-36 md:w-36 animate-ping rounded-full bg-rose-400/40"
              />
            )}
            <button
              type="button"
              disabled={!canInteractWithMic || isSpeaking}
              onClick={handleMicButtonClick}
              aria-label={isListening ? 'Stop listening' : 'Tap to speak'}
              className={`relative z-10 flex h-28 w-28 md:h-32 md:w-32 items-center justify-center rounded-full shadow-lg transition-transform active:scale-95 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500 disabled:shadow-none ${
                isListening
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {isListening ? (
                <Square className="h-10 w-10 fill-current" aria-hidden="true" />
              ) : (
                <Mic className="h-12 w-12" aria-hidden="true" />
              )}
            </button>
          </div>

          {isListening && (
            <div className="w-full max-w-xs md:max-w-sm space-y-1.5">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-rose-500 transition-[width] duration-100"
                  style={{ width: `${countdownPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>
                  {state.interimTranscript
                    ? `“${state.interimTranscript}”`
                    : 'Listening…'}
                </span>
                <span className="tabular-nums">{countdownSec}s</span>
              </div>
            </div>
          )}
        </section>

        <section className="w-full max-w-md md:max-w-xl">
          <div className="flex justify-center">
            <button
              type="button"
              disabled={!canTypeFallback}
              onClick={() =>
                setManualTypedQuestionIndex((prev) =>
                  prev === state.questionIndex ? null : state.questionIndex,
                )
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-stone-200/70 hover:text-slate-800 disabled:opacity-40"
            >
              <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
              Type what the child said
            </button>
          </div>

          {(!isSpeechRecognitionSupported() ||
            state.showTypedFallback ||
            manualTypedQuestionIndex === state.questionIndex) &&
            canTypeFallback && (
            <form
              onSubmit={(e) => void handleTypedSubmit(e)}
              className="mt-2 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm space-y-2"
            >
              {micErrorNote && (
                <p className="text-xs font-medium text-amber-800">
                  {micErrorNote}
                </p>
              )}
              <div className="flex gap-2">
                <input
                  id="typed-child-response"
                  name="typedChildResponse"
                  aria-label="Type what the child said"
                  type="text"
                  value={typedText}
                  onChange={(e) => setTypedText(e.target.value)}
                  placeholder={
                    isFollowUpStage
                      ? 'Type reasoning in child’s words…'
                      : 'e.g. 25, 35, or spoken number'
                  }
                  className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!typedText.trim()}
                  className="min-h-[42px] shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 disabled:bg-stone-300 disabled:text-stone-500"
                >
                  Submit
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
