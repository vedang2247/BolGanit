import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createRecognizerSession,
  isSpeechRecognitionSupported,
} from '../recognizerWrapper';

interface MockRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives?: number;
  onresult: ((ev: unknown) => void) | null;
  onerror: ((ev: unknown) => void) | null;
  onend: (() => void) | null;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
}

describe('recognizerWrapper', () => {
  let lastInstance: MockRecognitionInstance | null = null;
  let stopShouldThrow = false;

  beforeEach(() => {
    lastInstance = null;
    stopShouldThrow = false;

    function createMockRecognition(): MockRecognitionInstance {
      const instance: MockRecognitionInstance = {
        lang: '',
        continuous: true,
        interimResults: false,
        onresult: null,
        onerror: null,
        onend: null,
        start: vi.fn(),
        stop: vi.fn(() => {
          if (stopShouldThrow) {
            throw new Error('InvalidStateError');
          }
        }),
      };
      lastInstance = instance;
      return instance;
    }

    vi.stubGlobal('window', {
      webkitSpeechRecognition: function MockSpeechRecognition() {
        return createMockRecognition();
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('detects SpeechRecognition and webkitSpeechRecognition support', () => {
    expect(isSpeechRecognitionSupported()).toBe(true);

    vi.stubGlobal('window', {});
    expect(isSpeechRecognitionSupported()).toBe(false);
  });

  it('configures mr-IN / hi-IN, continuous=false, interimResults=true and emits interim + final', () => {
    const onInterim = vi.fn();
    const onFinal = vi.fn();

    const session = createRecognizerSession({
      lang: 'mr',
      onInterim,
      onFinal,
    });

    session.start();
    expect(lastInstance?.lang).toBe('mr-IN');
    expect(lastInstance?.continuous).toBe(false);
    expect(lastInstance?.interimResults).toBe(true);

    lastInstance?.onresult?.({
      results: [{ isFinal: false, length: 1, 0: { transcript: 'पंच' } }],
    });
    expect(onInterim).toHaveBeenCalledWith('पंच');

    // Android quirk: confidence === 0 must NOT be marked as low confidence
    lastInstance?.onresult?.({
      results: [
        {
          isFinal: true,
          length: 1,
          0: { transcript: 'पंचवीस', confidence: 0 },
        },
      ],
    });
    expect(onFinal).toHaveBeenCalledWith({
      transcript: 'पंचवीस',
      confidence: 0,
      isLowConfidence: false,
    });
  });

  it('handles undefined and low confidence values properly', () => {
    const onFinal = vi.fn();

    const s1 = createRecognizerSession({ lang: 'hi', onFinal });
    s1.start();
    expect(lastInstance?.lang).toBe('hi-IN');
    lastInstance?.onresult?.({
      results: [
        {
          isFinal: true,
          length: 1,
          0: { transcript: 'पच्चीस', confidence: undefined },
        },
      ],
    });
    expect(onFinal).toHaveBeenLastCalledWith({
      transcript: 'पच्चीस',
      confidence: 0,
      isLowConfidence: false,
    });

    const s2 = createRecognizerSession({ lang: 'hi', onFinal });
    s2.start();
    lastInstance?.onresult?.({
      results: [
        {
          isFinal: true,
          length: 1,
          0: { transcript: 'पच्चीस', confidence: 0.42 },
        },
      ],
    });
    expect(onFinal).toHaveBeenLastCalledWith({
      transcript: 'पच्चीस',
      confidence: 0.42,
      isLowConfidence: true,
    });
  });

  it('maps audio-capture, not-allowed/service-not-allowed/network, and no-speech errors cleanly', () => {
    const cases: readonly [string, string][] = [
      ['audio-capture', 'AUDIO_CONFLICT'],
      ['not-allowed', 'FALLBACK_TO_TYPE'],
      ['service-not-allowed', 'FALLBACK_TO_TYPE'],
      ['network', 'FALLBACK_TO_TYPE'],
      ['no-speech', 'NO_SPEECH'],
    ];

    for (const [browserError, expectedType] of cases) {
      const onError = vi.fn();
      const session = createRecognizerSession({ lang: 'mr', onError });
      session.start();
      lastInstance?.onerror?.({ error: browserError });
      expect(onError).toHaveBeenCalledWith(expectedType, browserError);
    }
  });

  it('configures dynamic bcp47 locales for all 8 languages and falls back cleanly when or-IN fails', () => {
    const locales: readonly [
      'mr' | 'hi' | 'en' | 'ta' | 'te' | 'or' | 'bn' | 'gu',
      string,
    ][] = [
      ['mr', 'mr-IN'],
      ['hi', 'hi-IN'],
      ['en', 'en-IN'],
      ['ta', 'ta-IN'],
      ['te', 'te-IN'],
      ['or', 'or-IN'],
      ['bn', 'bn-IN'],
      ['gu', 'gu-IN'],
    ];

    for (const [lang, expectedBcp47] of locales) {
      const session = createRecognizerSession({ lang });
      session.start();
      expect(lastInstance?.lang).toBe(expectedBcp47);
    }

    const onUnsupported = vi.fn();
    const orSession1 = createRecognizerSession({
      lang: 'or',
      onError: onUnsupported,
    });
    orSession1.start();
    lastInstance?.onerror?.({ error: 'language-not-supported' });
    expect(onUnsupported).toHaveBeenCalledWith(
      'FALLBACK_TO_TYPE',
      'language-not-supported',
    );

    vi.stubGlobal('window', {
      webkitSpeechRecognition: function FailingStartRecognition() {
        return {
          lang: '',
          continuous: true,
          interimResults: false,
          onresult: null,
          onerror: null,
          onend: null,
          start: () => {
            const err = new Error('Locale or-IN unsupported');
            err.name = 'NotSupportedError';
            throw err;
          },
          stop: vi.fn(),
        };
      },
    });

    const onThrow = vi.fn();
    const orSession2 = createRecognizerSession({
      lang: 'or',
      onError: onThrow,
    });
    expect(() => orSession2.start()).not.toThrow();
    expect(onThrow).toHaveBeenCalledWith('FALLBACK_TO_TYPE', 'notsupportederror');
  });

  it('never throws if start() or stop() is called twice', () => {
    stopShouldThrow = true;
    const session = createRecognizerSession({ lang: 'mr' });

    expect(() => {
      session.start();
      session.start();
    }).not.toThrow();
    expect(lastInstance?.start).toHaveBeenCalledTimes(1);

    expect(() => {
      session.stop();
      session.stop();
    }).not.toThrow();
    expect(lastInstance?.stop).toHaveBeenCalledTimes(1);
  });
});
