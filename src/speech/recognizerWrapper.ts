import { getLanguageConfig } from '../data/languages';
import type { Language } from '../types/models';

export type RecognizerErrorType =
  | 'AUDIO_CONFLICT'
  | 'FALLBACK_TO_TYPE'
  | 'NO_SPEECH';

export interface RecognizerFinalResult {
  transcript: string;
  confidence: number;
  isLowConfidence: boolean;
}

export interface CreateRecognizerOptions {
  lang: Language;
  onInterim?: (transcript: string) => void;
  onFinal?: (result: RecognizerFinalResult) => void;
  onError?: (errorType: RecognizerErrorType, rawError?: string) => void;
}

export interface RecognizerSession {
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript?: string;
  confidence?: number;
}

interface SpeechRecognitionResultLike {
  isFinal?: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike | undefined;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike | undefined;
}

interface SpeechRecognitionEventLike {
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives?: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WebSpeechWindow extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

const LOW_CONFIDENCE_THRESHOLD = 0.55;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const speechWin = window as WebSpeechWindow;
  return (
    speechWin.SpeechRecognition ?? speechWin.webkitSpeechRecognition ?? null
  );
}

/**
 * Reports whether browser Web Speech Recognition (`SpeechRecognition` or `webkitSpeechRecognition`)
 * is available in the current environment.
 */
export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

function mapRecognitionError(errorCode: string): RecognizerErrorType {
  if (errorCode === 'audio-capture') {
    return 'AUDIO_CONFLICT';
  }
  if (errorCode === 'no-speech') {
    return 'NO_SPEECH';
  }
  return 'FALLBACK_TO_TYPE';
}

/**
 * Creates a single-utterance Web Speech recognition session configured dynamically
 * from the language registry's `bcp47` locale, handling Android confidence quirks
 * (`confidence === 0` is valid) and falling back cleanly when a locale or mic fails.
 */
export function createRecognizerSession(
  options: CreateRecognizerOptions,
): RecognizerSession {
  const { lang, onInterim, onFinal, onError } = options;

  let recognition: SpeechRecognitionInstance | null = null;
  let isActive = false;
  let stoppedByCaller = false;
  let finalEmitted = false;
  let errorEmitted = false;
  let latestTranscript = '';

  const emitError = (errorType: RecognizerErrorType, rawError?: string) => {
    if (errorEmitted) {
      return;
    }
    errorEmitted = true;
    onError?.(errorType, rawError);
  };

  const emitFinal = (transcript: string, confidence: number) => {
    if (finalEmitted) {
      return;
    }
    finalEmitted = true;
    const safeConfidence =
      typeof confidence === 'number' && !Number.isNaN(confidence)
        ? confidence
        : 0;
    // Android Chrome often emits confidence === 0 on valid transcripts; never treat 0 as low confidence.
    const isLowConfidence =
      safeConfidence > 0 && safeConfidence < LOW_CONFIDENCE_THRESHOLD;

    onFinal?.({
      transcript,
      confidence: safeConfidence,
      isLowConfidence,
    });
  };

  const start = (): void => {
    if (isActive) {
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      emitError('FALLBACK_TO_TYPE', 'unsupported');
      return;
    }

    stoppedByCaller = false;
    finalEmitted = false;
    errorEmitted = false;
    latestTranscript = '';

    let instance: SpeechRecognitionInstance;
    try {
      instance = new RecognitionCtor();
      instance.lang = getLanguageConfig(lang).bcp47;
      instance.continuous = false;
      instance.interimResults = true;
      instance.maxAlternatives = 1;
    } catch {
      emitError('FALLBACK_TO_TYPE', 'init-failed');
      return;
    }

    instance.onresult = (event: SpeechRecognitionEventLike) => {
      const parts: string[] = [];
      let hasFinalResult = false;
      let finalConfidence = 0;

      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const alt = result?.[0];
        const piece = alt?.transcript?.trim();
        if (piece) {
          parts.push(piece);
        }
        if (result?.isFinal) {
          hasFinalResult = true;
          finalConfidence =
            typeof alt?.confidence === 'number' ? alt.confidence : 0;
        }
      }

      const combined = parts.join(' ').trim();
      latestTranscript = combined;

      if (hasFinalResult) {
        isActive = false;
        emitFinal(combined, finalConfidence);
      } else if (combined) {
        onInterim?.(combined);
      }
    };

    instance.onerror = (event: SpeechRecognitionErrorEventLike) => {
      const rawCode = event?.error ?? 'unknown';
      isActive = false;

      if (stoppedByCaller && rawCode === 'aborted') {
        return;
      }

      if (
        rawCode === 'not-allowed' ||
        rawCode === 'service-not-allowed' ||
        rawCode === 'network' ||
        rawCode === 'audio-capture' ||
        rawCode === 'no-speech'
      ) {
        emitError(mapRecognitionError(rawCode), rawCode);
        return;
      }

      emitError('FALLBACK_TO_TYPE', rawCode);
    };

    instance.onend = () => {
      isActive = false;
      if (!finalEmitted && !errorEmitted) {
        if (latestTranscript) {
          emitFinal(latestTranscript, 0);
        } else if (!stoppedByCaller) {
          emitError('NO_SPEECH', 'ended-empty');
        }
      }
    };

    recognition = instance;
    isActive = true;

    try {
      instance.start();
    } catch (err) {
      isActive = false;
      const errName =
        err instanceof Error ? err.name.toLowerCase() : 'start-failed';
      const isFallbackError =
        errName.includes('notallowed') ||
        errName.includes('notsupported') ||
        errName.includes('language') ||
        errName.includes('syntax');
      emitError(
        isFallbackError ? 'FALLBACK_TO_TYPE' : 'AUDIO_CONFLICT',
        errName,
      );
    }
  };

  const stop = (): void => {
    if (!isActive || stoppedByCaller) {
      return;
    }

    stoppedByCaller = true;
    isActive = false;

    const instance = recognition;
    if (!instance) {
      return;
    }

    try {
      instance.stop();
    } catch {
      // Never throw if stop is invoked after recognition already ended
    }
  };

  return { start, stop };
}
