import { PROMPTS, QUESTION_BY_ID } from '../data/questions';
import type { Language, QuestionId, SpokenPrompt } from '../types/models';

export type PromptKey = QuestionId | 'followUp' | 'retry' | 'finish';

export interface VoiceSupportInfo {
  hasNativeVoice: boolean;
  selectedVoiceName: string | null;
}

interface WebkitAudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

const SPEECH_RATE = 0.92;
const MIN_SAFETY_TIMEOUT_MS = 6000;
const MAX_SAFETY_TIMEOUT_MS = 15000;
const MS_PER_CHAR = 180;

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
let activeTimerId: ReturnType<typeof setTimeout> | null = null;
let activeResolve: (() => void) | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let sharedAudioContext: AudioContext | null = null;

function hasSpeechSynthesis(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined' &&
    window.speechSynthesis !== null
  );
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!hasSpeechSynthesis()) {
    cachedVoices = [];
    return cachedVoices;
  }

  try {
    const voices = window.speechSynthesis.getVoices();
    if (Array.isArray(voices)) {
      cachedVoices = voices;
    }
  } catch {
    cachedVoices = [];
  }

  return cachedVoices;
}

function ensureVoicesListener(): void {
  if (voicesListenerAttached || !hasSpeechSynthesis()) {
    return;
  }

  voicesListenerAttached = true;
  refreshVoices();

  try {
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        refreshVoices();
      });
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        refreshVoices();
      };
    }
  } catch {
    // Ignore restricted speechSynthesis environments
  }
}

ensureVoicesListener();

function normalizeLangTag(lang: string): string {
  return lang.trim().replace(/_/g, '-').toLowerCase();
}

function findBestVoiceForTag(
  voices: readonly SpeechSynthesisVoice[],
  exactTag: string,
  languagePrefix?: string,
): SpeechSynthesisVoice | null {
  const exactMatches = voices.filter(
    (voice) => normalizeLangTag(voice.lang) === exactTag,
  );
  if (exactMatches.length > 0) {
    return exactMatches.find((voice) => voice.localService) ?? exactMatches[0];
  }

  if (languagePrefix) {
    const prefixMatches = voices.filter((voice) => {
      const normalized = normalizeLangTag(voice.lang);
      return (
        normalized === languagePrefix ||
        normalized.startsWith(`${languagePrefix}-`)
      );
    });
    if (prefixMatches.length > 0) {
      return prefixMatches.find((voice) => voice.localService) ?? prefixMatches[0];
    }
  }

  return null;
}

function resolveVoiceSelection(lang: Language): {
  nativeVoice: SpeechSynthesisVoice | null;
  fallbackVoice: SpeechSynthesisVoice | null;
} {
  ensureVoicesListener();
  const voices = refreshVoices();
  const targetExact = lang === 'mr' ? 'mr-in' : 'hi-in';
  const nativeVoice = findBestVoiceForTag(voices, targetExact, lang);
  const fallbackVoice = nativeVoice ? null : findBestVoiceForTag(voices, 'en-in');
  return { nativeVoice, fallbackVoice };
}

function getPromptContent(promptKey: PromptKey, lang: Language): SpokenPrompt {
  if (promptKey === 'Q1' || promptKey === 'Q2' || promptKey === 'Q3') {
    return QUESTION_BY_ID[promptKey].prompts[lang];
  }
  return PROMPTS[lang][promptKey];
}

function clearActiveSpeechState(): void {
  if (activeTimerId !== null) {
    clearTimeout(activeTimerId);
    activeTimerId = null;
  }
  activeUtterance = null;
  if (activeResolve) {
    const resolvePrev = activeResolve;
    activeResolve = null;
    resolvePrev();
  }
}

/**
 * Checks whether a native Marathi (`mr-IN`) or Hindi (`hi-IN`) voice is available,
 * or reports the `en-IN` / browser-default fallback voice that will be used.
 */
export function checkVoiceSupport(lang: Language): VoiceSupportInfo {
  const { nativeVoice, fallbackVoice } = resolveVoiceSelection(lang);

  if (nativeVoice) {
    return {
      hasNativeVoice: true,
      selectedVoiceName: nativeVoice.name,
    };
  }

  return {
    hasNativeVoice: false,
    selectedVoiceName: fallbackVoice ? fallbackVoice.name : null,
  };
}

/**
 * Stops any ongoing SpeechSynthesis playback immediately and resolves any pending `speakPrompt`.
 */
export function stopSpeaking(): void {
  clearActiveSpeechState();
  if (!hasSpeechSynthesis()) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancel errors on unsupported browsers
  }
}

/**
 * Speaks a diagnostic prompt in Devanagari using a native `mr-IN`/`hi-IN` voice at rate 0.92,
 * or falls back to Roman script with an `en-IN` / browser-default voice if native TTS is absent.
 * Always resolves on `onend`, `onerror`, cancellation, or a safety timeout.
 */
export function speakPrompt(promptKey: PromptKey, lang: Language): Promise<void> {
  if (
    !hasSpeechSynthesis() ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    return Promise.resolve();
  }

  stopSpeaking();

  const prompt = getPromptContent(promptKey, lang);
  const { nativeVoice, fallbackVoice } = resolveVoiceSelection(lang);

  const text = nativeVoice ? prompt.devanagari : prompt.roman;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = SPEECH_RATE;

  if (nativeVoice) {
    utterance.voice = nativeVoice;
    utterance.lang = nativeVoice.lang;
  } else if (fallbackVoice) {
    utterance.voice = fallbackVoice;
    utterance.lang = fallbackVoice.lang;
  } else {
    utterance.lang = 'en-IN';
  }

  return new Promise<void>((resolve) => {
    let settled = false;

    const finish = () => {
      if (settled) {
        return;
      }
      settled = true;
      if (activeTimerId !== null) {
        clearTimeout(activeTimerId);
        activeTimerId = null;
      }
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
      if (activeResolve === finish) {
        activeResolve = null;
      }
      resolve();
    };

    activeResolve = finish;
    activeUtterance = utterance;

    utterance.onend = finish;
    utterance.onerror = finish;

    const timeoutMs = Math.max(
      MIN_SAFETY_TIMEOUT_MS,
      Math.min(MAX_SAFETY_TIMEOUT_MS, text.length * MS_PER_CHAR),
    );
    activeTimerId = setTimeout(finish, timeoutMs);

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      finish();
    }
  });
}

/**
 * Plays a gentle 200ms two-note ascending chime via Web Audio API OscillatorNode
 * (used at Step 6 completion). Fails silently if Web Audio is unavailable.
 */
export function playSoftChime(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const AudioCtx =
      window.AudioContext ?? (window as WebkitAudioWindow).webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
      sharedAudioContext = new AudioCtx();
    }

    const ctx = sharedAudioContext;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      void ctx.resume().catch(() => {});
    }

    const startTime = ctx.currentTime;
    const notes: readonly { freq: number; offset: number; duration: number }[] = [
      { freq: 523.25, offset: 0, duration: 0.1 },
      { freq: 659.25, offset: 0.09, duration: 0.11 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, startTime + note.offset);

      gain.gain.setValueAtTime(0.001, startTime + note.offset);
      gain.gain.exponentialRampToValueAtTime(0.12, startTime + note.offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        startTime + note.offset + note.duration,
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime + note.offset);
      osc.stop(startTime + note.offset + note.duration);
    }
  } catch {
    // Never fail UX if Web Audio API is blocked or unavailable
  }
}
