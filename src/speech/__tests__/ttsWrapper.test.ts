import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROMPTS, QUESTION_BY_ID } from '../../data/questions';

class MockUtterance {
  text: string;
  lang = '';
  voice: SpeechSynthesisVoice | null = null;
  rate = 1;
  onend: ((ev: unknown) => void) | null = null;
  onerror: ((ev: unknown) => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

function makeVoice(
  name: string,
  lang: string,
  localService = true,
): SpeechSynthesisVoice {
  return {
    name,
    lang,
    localService,
    default: false,
    voiceURI: name,
  };
}

describe('ttsWrapper', () => {
  let mockVoices: SpeechSynthesisVoice[] = [];
  let spokenUtterances: MockUtterance[] = [];
  let cancelMock: ReturnType<typeof vi.fn>;
  let speakMock: ReturnType<typeof vi.fn>;
  let voicesChangedHandler: (() => void) | null = null;

  beforeEach(async () => {
    vi.resetModules();
    vi.useFakeTimers();

    mockVoices = [];
    spokenUtterances = [];
    voicesChangedHandler = null;
    cancelMock = vi.fn();
    speakMock = vi.fn((utterance: MockUtterance) => {
      spokenUtterances.push(utterance);
    });

    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);
    vi.stubGlobal('window', {
      speechSynthesis: {
        getVoices: () => mockVoices,
        cancel: cancelMock,
        speak: speakMock,
        addEventListener: (_event: string, cb: () => void) => {
          voicesChangedHandler = cb;
        },
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('detects native mr-IN / hi-IN voices and falls back to hi-IN / en-IN or browser default', async () => {
    const { checkVoiceSupport } = await import('../ttsWrapper');

    expect(checkVoiceSupport('mr')).toEqual({
      hasNativeVoice: false,
      selectedVoiceName: null,
    });

    mockVoices = [makeVoice('Rishi', 'en-IN')];
    voicesChangedHandler?.();
    expect(checkVoiceSupport('mr')).toEqual({
      hasNativeVoice: false,
      selectedVoiceName: 'Rishi',
    });

    mockVoices = [
      makeVoice('Rishi', 'en-IN'),
      makeVoice('Google मराठी', 'mr-IN'),
      makeVoice('Microsoft Swara', 'hi_IN'),
    ];
    voicesChangedHandler?.();

    expect(checkVoiceSupport('mr')).toEqual({
      hasNativeVoice: true,
      selectedVoiceName: 'Google मराठी',
    });
    expect(checkVoiceSupport('hi')).toEqual({
      hasNativeVoice: true,
      selectedVoiceName: 'Microsoft Swara',
    });
  });

  it('speaks Devanagari at rate 0.92 with native voice and cancels prior utterance', async () => {
    mockVoices = [makeVoice('Google मराठी', 'mr-IN')];
    const { speakPrompt } = await import('../ttsWrapper');

    const promise = speakPrompt('Q1', 'mr');
    // Allow async bundled audio check to resolve before speechSynthesis runs
    await vi.advanceTimersByTimeAsync(0);

    expect(cancelMock).toHaveBeenCalledTimes(1);
    expect(speakMock).toHaveBeenCalledTimes(1);

    const utt = spokenUtterances[0];
    expect(utt?.text).toBe(QUESTION_BY_ID.Q1.prompts.mr.native);
    expect(utt?.rate).toBe(0.92);
    expect(utt?.voice?.name).toBe('Google मराठी');
    expect(utt?.lang).toBe('mr-IN');

    utt?.onend?.({});
    await expect(promise).resolves.toBeUndefined();
  });

  it('falls back to Roman script with en-IN voice when native voice is missing and resolves on onerror', async () => {
    mockVoices = [makeVoice('Rishi', 'en-IN')];
    const { speakPrompt } = await import('../ttsWrapper');

    const promise = speakPrompt('followUp', 'hi');
    await vi.advanceTimersByTimeAsync(0);

    const utt = spokenUtterances[0];
    expect(utt?.text).toBe(PROMPTS.hi.followUp.roman);
    expect(utt?.voice?.name).toBe('Rishi');
    expect(utt?.lang).toBe('en-IN');

    utt?.onerror?.({});
    await expect(promise).resolves.toBeUndefined();
  });

  it('prefers hi-IN Devanagari voice for Marathi when mr-IN OS voice is absent', async () => {
    mockVoices = [
      makeVoice('Microsoft David', 'en-US'),
      makeVoice('Google हिन्दी', 'hi-IN'),
    ];
    const { speakPrompt } = await import('../ttsWrapper');

    const promise = speakPrompt('Q1', 'mr');
    await vi.advanceTimersByTimeAsync(0);

    const utt = spokenUtterances[0];
    expect(utt?.text).toBe(QUESTION_BY_ID.Q1.prompts.mr.native);
    expect(utt?.voice?.name).toBe('Google हिन्दी');
    expect(utt?.lang).toBe('hi-IN');

    utt?.onend?.({});
    await expect(promise).resolves.toBeUndefined();
  });

  it('plays bundled static Marathi/Hindi MP3 audio first when browser Audio is available, falling back on error', async () => {
    const playedSrcs: string[] = [];
    interface MockAudioEl {
      src: string;
      preload: string;
      onended: (() => void) | null;
      onerror: (() => void) | null;
      pause: ReturnType<typeof vi.fn>;
      removeAttribute: ReturnType<typeof vi.fn>;
      load: ReturnType<typeof vi.fn>;
      play: ReturnType<typeof vi.fn>;
    }
    const createdAudios: MockAudioEl[] = [];

    function MockAudio(src: string): MockAudioEl {
      const el: MockAudioEl = {
        src,
        preload: 'none',
        onended: null,
        onerror: null,
        pause: vi.fn(),
        removeAttribute: vi.fn(),
        load: vi.fn(),
        play: vi.fn(() => {
          playedSrcs.push(src);
          return Promise.resolve();
        }),
      };
      createdAudios.push(el);
      return el;
    }

    vi.stubGlobal('window', {
      Audio: MockAudio,
      speechSynthesis: {
        getVoices: () => [makeVoice('Microsoft David', 'en-US')],
        cancel: cancelMock,
        speak: speakMock,
        addEventListener: vi.fn(),
      },
    });

    const { speakPrompt } = await import('../ttsWrapper');
    const p1 = speakPrompt('Q1', 'mr');
    expect(playedSrcs).toEqual(['/audio/mr/Q1.mp3']);
    expect(speakMock).not.toHaveBeenCalled();
    createdAudios[0]?.onended?.();
    await expect(p1).resolves.toBeUndefined();

    // If audio errors, automatically fall back to speechSynthesis
    const p2 = speakPrompt('Q2', 'hi');
    createdAudios[1]?.onerror?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(speakMock).toHaveBeenCalledTimes(1);
    spokenUtterances[0]?.onend?.({});
    await expect(p2).resolves.toBeUndefined();
  });

  it('speaks new registry languages dynamically and falls back cleanly for Odia without bundled MP3s', async () => {
    const mockAudioCtor = vi.fn();
    mockVoices = [
      makeVoice('Rishi', 'en-IN'),
      makeVoice('Google தமிழ்', 'ta-IN'),
    ];
    vi.stubGlobal('window', {
      Audio: mockAudioCtor,
      speechSynthesis: {
        getVoices: () => mockVoices,
        cancel: cancelMock,
        speak: speakMock,
        addEventListener: vi.fn(),
      },
    });

    const { checkVoiceSupport, hasBundledVoiceAudio, speakPrompt } =
      await import('../ttsWrapper');

    expect(hasBundledVoiceAudio('mr')).toBe(true);
    expect(hasBundledVoiceAudio('ta')).toBe(false);
    expect(hasBundledVoiceAudio('or')).toBe(false);

    expect(checkVoiceSupport('ta')).toEqual({
      hasNativeVoice: true,
      selectedVoiceName: 'Google தமிழ்',
    });
    expect(checkVoiceSupport('or')).toEqual({
      hasNativeVoice: false,
      selectedVoiceName: 'Rishi',
    });

    const taPromise = speakPrompt('Q1', 'ta');
    await vi.advanceTimersByTimeAsync(0);
    expect(mockAudioCtor).not.toHaveBeenCalled();
    expect(spokenUtterances[0]?.text).toBe(QUESTION_BY_ID.Q1.prompts.ta.native);
    expect(spokenUtterances[0]?.lang).toBe('ta-IN');
    spokenUtterances[0]?.onend?.({});
    await expect(taPromise).resolves.toBeUndefined();

    const orPromise = speakPrompt('followUp', 'or');
    await vi.advanceTimersByTimeAsync(0);
    expect(mockAudioCtor).not.toHaveBeenCalled();
    expect(spokenUtterances[1]?.text).toBe(PROMPTS.or.followUp.roman);
    expect(spokenUtterances[1]?.lang).toBe('en-IN');
    spokenUtterances[1]?.onend?.({});
    await expect(orPromise).resolves.toBeUndefined();
  });

  it('keeps Hindi and Marathi configs strictly distinct and prioritizes en-IN then en-* for English', async () => {
    const { getLanguageConfig } = await import('../../data/languages');
    const hiConfig = getLanguageConfig('hi');
    const mrConfig = getLanguageConfig('mr');

    expect(hiConfig.bcp47).toBe('hi-IN');
    expect(mrConfig.bcp47).toBe('mr-IN');
    expect(hiConfig.prompts.Q1.native).not.toBe(mrConfig.prompts.Q1.native);
    expect(hiConfig.prompts.followUp.native).not.toBe(
      mrConfig.prompts.followUp.native,
    );
    expect(hiConfig.prompts.finish.native).not.toBe(
      mrConfig.prompts.finish.native,
    );

    const mockAudioCtor = vi.fn();
    mockVoices = [
      makeVoice('Microsoft David', 'en-US'),
      makeVoice('Rishi', 'en-IN'),
    ];
    vi.stubGlobal('window', {
      Audio: mockAudioCtor,
      speechSynthesis: {
        getVoices: () => mockVoices,
        cancel: cancelMock,
        speak: speakMock,
        addEventListener: vi.fn(),
      },
    });

    const { checkVoiceSupport, hasBundledVoiceAudio, speakPrompt } =
      await import('../ttsWrapper');

    expect(hasBundledVoiceAudio('en')).toBe(false);
    expect(checkVoiceSupport('en')).toEqual({
      hasNativeVoice: true,
      selectedVoiceName: 'Rishi',
    });

    const enInPromise = speakPrompt('Q1', 'en');
    await vi.advanceTimersByTimeAsync(0);
    expect(mockAudioCtor).not.toHaveBeenCalled();
    expect(spokenUtterances[0]?.text).toBe('What is 42 minus 17?');
    expect(spokenUtterances[0]?.voice?.name).toBe('Rishi');
    expect(spokenUtterances[0]?.lang).toBe('en-IN');
    spokenUtterances[0]?.onend?.({});
    await expect(enInPromise).resolves.toBeUndefined();

    // When en-IN is absent, fall back to any en-* voice with hasNativeVoice: true
    mockVoices = [makeVoice('Google UK English Female', 'en-GB')];
    voicesChangedHandler?.();
    expect(checkVoiceSupport('en')).toEqual({
      hasNativeVoice: true,
      selectedVoiceName: 'Google UK English Female',
    });

    const enGbPromise = speakPrompt('finish', 'en');
    await vi.advanceTimersByTimeAsync(0);
    expect(spokenUtterances[1]?.text).toBe(
      'Well done! Now please hand the phone to your teacher.',
    );
    expect(spokenUtterances[1]?.lang).toBe('en-GB');
    spokenUtterances[1]?.onend?.({});
    await expect(enGbPromise).resolves.toBeUndefined();
  });

  it('resolves via safety timeout if Chrome never fires onend or onerror', async () => {
    const { speakPrompt } = await import('../ttsWrapper');

    let resolved = false;
    const promise = speakPrompt('retry', 'mr').then(() => {
      resolved = true;
    });

    expect(resolved).toBe(false);
    await vi.advanceTimersByTimeAsync(15000);
    await promise;
    expect(resolved).toBe(true);
  });

  it('stopSpeaking cancels speechSynthesis and resolves any pending speakPrompt', async () => {
    const { speakPrompt, stopSpeaking } = await import('../ttsWrapper');

    let resolved = false;
    const promise = speakPrompt('finish', 'hi').then(() => {
      resolved = true;
    });

    await vi.advanceTimersByTimeAsync(0);
    stopSpeaking();
    await promise;
    expect(resolved).toBe(true);
    expect(cancelMock).toHaveBeenCalledTimes(2);
  });

  it('playSoftChime triggers two Web Audio oscillator notes and catches errors gracefully', async () => {
    const startMock = vi.fn();
    const stopMock = vi.fn();
    const createOscillator = vi.fn(() => ({
      type: 'sine',
      frequency: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: startMock,
      stop: stopMock,
    }));
    const createGain = vi.fn(() => ({
      gain: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
    }));

    class MockAudioContext {
      state = 'running';
      currentTime = 1.0;
      destination = {};
      createOscillator = createOscillator;
      createGain = createGain;
    }

    vi.stubGlobal('window', {
      speechSynthesis: {
        getVoices: () => [],
        cancel: vi.fn(),
        speak: vi.fn(),
        addEventListener: vi.fn(),
      },
      AudioContext: MockAudioContext,
    });

    const { playSoftChime } = await import('../ttsWrapper');
    playSoftChime();
    expect(createOscillator).toHaveBeenCalledTimes(2);
    expect(startMock).toHaveBeenCalledTimes(2);
    expect(stopMock).toHaveBeenCalledTimes(2);

    // Should not throw when AudioContext constructor throws
    vi.resetModules();
    vi.stubGlobal('window', {
      AudioContext: class BrokenAudioContext {
        constructor() {
          throw new Error('blocked');
        }
      },
    });
    const mod2 = await import('../ttsWrapper');
    expect(() => mod2.playSoftChime()).not.toThrow();
  });
});
