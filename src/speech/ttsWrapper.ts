import { getLanguageConfig } from '../data/languages';
import type { Language, PromptKey, SpokenPrompt } from '../types/models';

export type { PromptKey };

export interface VoiceSupportInfo {
  hasNativeVoice: boolean;
  selectedVoiceName: string | null;
}

interface WebkitAudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
  Audio?: typeof Audio;
}

const SPEECH_RATE = 0.92;
const MIN_SAFETY_TIMEOUT_MS = 6000;
const MAX_SAFETY_TIMEOUT_MS = 15000;
const AUDIO_TIMEOUT_MS = 15000;
const MS_PER_CHAR = 180;

/** Languages that ship bundled offline native MP3 prompt recordings under `public/audio/{lang}/`. */
const BUNDLED_AUDIO_LANGUAGES: ReadonlySet<Language> = new Set(['mr', 'hi']);

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
let activeTimerId: ReturnType<typeof setTimeout> | null = null;
let activeResolve: (() => void) | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeAudioElement: HTMLAudioElement | null = null;
let activeSpeechSequence = 0;
let sharedAudioContext: AudioContext | null = null;

function hasSpeechSynthesis(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined' &&
    window.speechSynthesis !== null
  );
}

function getAudioConstructor(): typeof Audio | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as WebkitAudioWindow;
  if (typeof win.Audio === 'function') {
    return win.Audio;
  }
  return null;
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
  indianDevanagariVoice: SpeechSynthesisVoice | null;
  fallbackVoice: SpeechSynthesisVoice | null;
} {
  ensureVoicesListener();
  const voices = refreshVoices();
  const config = getLanguageConfig(lang);
  const targetExact = normalizeLangTag(config.bcp47);
  const nativeVoice = findBestVoiceForTag(voices, targetExact, lang);

  // If Marathi OS voice is missing, prefer an Indian Hindi voice (shared Devanagari script)
  // before falling back to Indian English (en-IN).
  const indianDevanagariVoice =
    !nativeVoice && lang === 'mr'
      ? findBestVoiceForTag(voices, 'hi-in', 'hi')
      : null;

  const fallbackVoice =
    nativeVoice || indianDevanagariVoice
      ? null
      : findBestVoiceForTag(voices, 'en-in');

  return { nativeVoice, indianDevanagariVoice, fallbackVoice };
}

function getPromptContent(promptKey: PromptKey, lang: Language): SpokenPrompt {
  return getLanguageConfig(lang).prompts[promptKey];
}

function clearActiveSpeechState(): void {
  activeSpeechSequence += 1;

  if (activeTimerId !== null) {
    clearTimeout(activeTimerId);
    activeTimerId = null;
  }

  if (activeAudioElement) {
    const audioEl = activeAudioElement;
    activeAudioElement = null;
    audioEl.onended = null;
    audioEl.onerror = null;
    try {
      audioEl.pause();
      audioEl.removeAttribute('src');
      audioEl.load();
    } catch {
      // Ignore cleanup errors on audio element
    }
  }

  activeUtterance = null;
  if (activeResolve) {
    const resolvePrev = activeResolve;
    activeResolve = null;
    resolvePrev();
  }
}

/** Reports whether the language includes bundled static MP3 audio clips. */
export function hasBundledVoiceAudio(lang: Language): boolean {
  return BUNDLED_AUDIO_LANGUAGES.has(lang);
}

/**
 * Checks whether a browser TTS voice matching the language's `bcp47` locale is available,
 * or reports the Indian fallback voice (`hi-IN` for `mr`, or `en-IN`) if present.
 */
export function checkVoiceSupport(lang: Language): VoiceSupportInfo {
  const { nativeVoice, indianDevanagariVoice, fallbackVoice } =
    resolveVoiceSelection(lang);

  if (nativeVoice) {
    return {
      hasNativeVoice: true,
      selectedVoiceName: nativeVoice.name,
    };
  }

  const chosenFallback = indianDevanagariVoice ?? fallbackVoice;
  return {
    hasNativeVoice: false,
    selectedVoiceName: chosenFallback ? chosenFallback.name : null,
  };
}

/**
 * Stops any ongoing prompt audio or SpeechSynthesis playback immediately and resolves pending `speakPrompt`.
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

function speakWithSpeechSynthesis(
  promptKey: PromptKey,
  lang: Language,
  sequenceId: number,
): Promise<void> {
  if (
    sequenceId !== activeSpeechSequence ||
    !hasSpeechSynthesis() ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    return Promise.resolve();
  }

  const prompt = getPromptContent(promptKey, lang);
  const { nativeVoice, indianDevanagariVoice, fallbackVoice } =
    resolveVoiceSelection(lang);

  const regionalVoice = nativeVoice ?? indianDevanagariVoice;
  const text = regionalVoice ? prompt.native : prompt.roman;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = SPEECH_RATE;

  if (regionalVoice) {
    utterance.voice = regionalVoice;
    utterance.lang = regionalVoice.lang;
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

function playBundledAudioPrompt(
  promptKey: PromptKey,
  lang: Language,
  sequenceId: number,
): Promise<boolean> {
  if (!BUNDLED_AUDIO_LANGUAGES.has(lang)) {
    return Promise.resolve(false);
  }

  const AudioCtor = getAudioConstructor();
  if (!AudioCtor) {
    return Promise.resolve(false);
  }

  return new Promise<boolean>((resolve) => {
    let settled = false;

    const audio = new AudioCtor(`/audio/${lang}/${promptKey}.mp3`);
    audio.preload = 'auto';

    const finish = (playedSuccessfully: boolean) => {
      if (settled) {
        return;
      }
      settled = true;
      if (activeTimerId !== null) {
        clearTimeout(activeTimerId);
        activeTimerId = null;
      }
      if (activeAudioElement === audio) {
        activeAudioElement = null;
      }
      if (activeResolve) {
        activeResolve = null;
      }
      audio.onended = null;
      audio.onerror = null;
      resolve(playedSuccessfully);
    };

    activeAudioElement = audio;
    activeResolve = () => finish(true);

    audio.onended = () => finish(true);
    audio.onerror = () => finish(sequenceId !== activeSpeechSequence);

    activeTimerId = setTimeout(() => finish(true), AUDIO_TIMEOUT_MS);

    try {
      const playResult = audio.play();
      if (playResult && typeof playResult.then === 'function') {
        playResult.catch(() => {
          finish(sequenceId !== activeSpeechSequence);
        });
      }
    } catch {
      finish(false);
    }
  });
}

/**
 * Speaks a diagnostic prompt using bundled audio where shipped (`mr`, `hi`) or browser TTS
 * via the language registry's `bcp47` locale and `native` script, falling back cleanly to
 * `en-IN` Roman script when a native browser voice is unavailable.
 */
export async function speakPrompt(
  promptKey: PromptKey,
  lang: Language,
): Promise<void> {
  stopSpeaking();
  const sequenceId = activeSpeechSequence;

  const playedBundled = await playBundledAudioPrompt(promptKey, lang, sequenceId);
  if (playedBundled || sequenceId !== activeSpeechSequence) {
    return;
  }

  await speakWithSpeechSynthesis(promptKey, lang, sequenceId);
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
