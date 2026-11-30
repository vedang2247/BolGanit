import {
  ENGLISH_ONES,
  ENGLISH_TENS,
  LANGUAGE_NUMBER_OVERRIDES,
  NUMBER_LOOKUP_0_TO_99,
  TAMIL_ONES,
  TAMIL_TENS,
  TELUGU_ONES,
  TELUGU_TENS,
} from '../data/numberLookup';
import type { Language } from '../types/models';

/** Result returned by `extractNumbers`. */
export interface ExtractedNumbersResult {
  numbers: number[];
  finalNumber: number | null;
  selfCorrected: boolean;
}

const CORRECTION_CUES: ReadonlySet<string> = new Set([
  // Marathi & Hindi
  'nahi',
  'naahi',
  'nahin',
  'नहीं',
  'नही',
  'नाही',
  // Tamil
  'illai',
  'illa',
  'இல்லை',
  'இல்ல',
  // Telugu
  'ledu',
  'kaadu',
  'kadu',
  'లేదు',
  'కాదు',
  // Odia
  'na',
  'nuhe',
  'nuhai',
  'ନା',
  'ନାହିଁ',
  'ନୁହେଁ',
  // Bengali
  'না',
  // Gujarati
  'nathi',
  'નથી',
  'ના',
  'નહીં',
  // English
  'sorry',
  'no',
  'wait',
]);

const REGIONAL_DIGIT_ZERO_CODES: readonly number[] = [
  0x0966, // Devanagari ०-९
  0x09e6, // Bengali ০-৯
  0x0ae6, // Gujarati ૦-૯
  0x0b66, // Odia ୦-୯
  0x0be6, // Tamil ௦-௯
  0x0c66, // Telugu ౦-౯
];

/** Convert regional Indian Unicode digits (Devanagari, Bengali, Gujarati, Odia, Tamil, Telugu) to ASCII 0-9. */
function convertRegionalDigits(text: string): string {
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    let converted = ch;
    for (const zeroCode of REGIONAL_DIGIT_ZERO_CODES) {
      if (code >= zeroCode && code <= zeroCode + 9) {
        converted = String(code - zeroCode);
        break;
      }
    }
    out += converted;
  }
  return out;
}

function isAllowedTranscriptChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  const isLowerAscii = code >= 0x61 && code <= 0x7a;
  const isDigit = code >= 0x30 && code <= 0x39;
  const isSpace = ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r';
  if (isLowerAscii || isDigit || isSpace) {
    return true;
  }

  // Preserve letters and combining marks across Devanagari, Bengali, Gujarati, Odia, Tamil, and Telugu.
  const isDevanagari =
    (code >= 0x0900 && code <= 0x0963) || (code >= 0x0971 && code <= 0x097f);
  const isBengali =
    (code >= 0x0980 && code <= 0x09e3) || (code >= 0x09f0 && code <= 0x09ff);
  const isGujarati =
    (code >= 0x0a80 && code <= 0x0ae3) || (code >= 0x0af9 && code <= 0x0aff);
  const isOdia =
    (code >= 0x0b00 && code <= 0x0b63) || (code >= 0x0b70 && code <= 0x0b77);
  const isTamil = code >= 0x0b80 && code <= 0x0be3;
  const isTelugu = code >= 0x0c00 && code <= 0x0c63;

  return (
    isDevanagari || isBengali || isGujarati || isOdia || isTamil || isTelugu
  );
}

/** Normalize Unicode, lowercase, and strip punctuation while preserving Indic script letters/marks. */
function tokenizeTranscript(rawText: string): string[] {
  const asciiDigits = convertRegionalDigits(rawText.normalize('NFC'))
    // Drop ZWJ/ZWNJ so regional conjuncts match standard script spellings.
    .replace(/[\u200C\u200D]/g, '')
    .toLowerCase();

  let cleaned = '';
  for (const ch of asciiDigits) {
    cleaned += isAllowedTranscriptChar(ch) ? ch : ' ';
  }

  return cleaned.trim().split(/\s+/).filter(Boolean);
}

function matchTwoWordCompound(first: string, second: string): number | null {
  const enT = ENGLISH_TENS[first];
  const enO = ENGLISH_ONES[second];
  if (enT !== undefined && enO !== undefined) {
    return enT + enO;
  }

  const taT = TAMIL_TENS[first];
  const taO = TAMIL_ONES[second];
  if (taT !== undefined && taO !== undefined) {
    return taT + taO;
  }

  const teT = TELUGU_TENS[first];
  const teO = TELUGU_ONES[second];
  if (teT !== undefined && teO !== undefined) {
    return teT + teO;
  }

  return null;
}

/**
 * Deterministically extracts integers in 0..99 from multilingual math speech transcripts
 * across 7 Indian languages and English code-mixing, resolving regional digits,
 * 2-word compounds, lookup words, and self-correction cues.
 */
export function extractNumbers(
  rawText: string,
  lang?: Language,
): ExtractedNumbersResult {
  if (!rawText.trim()) {
    return { numbers: [], finalNumber: null, selfCorrected: false };
  }

  const tokens = tokenizeTranscript(rawText);
  const numbers: number[] = [];
  const langOverrides = lang ? LANGUAGE_NUMBER_OVERRIDES[lang] : undefined;
  let cueSinceLastNumber = false;
  let selfCorrected = false;

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];

    if (CORRECTION_CUES.has(token)) {
      if (numbers.length > 0) {
        cueSinceLastNumber = true;
      }
      continue;
    }

    let parsed: number | null = null;

    if (/^\d+$/.test(token)) {
      const value = Number.parseInt(token, 10);
      if (value >= 0 && value <= 99) {
        parsed = value;
      }
    } else if (i + 1 < tokens.length) {
      const compound = matchTwoWordCompound(token, tokens[i + 1]);
      if (compound !== null) {
        parsed = compound;
        i += 1;
      }
    }

    if (parsed === null && langOverrides) {
      const overrideVal = langOverrides[token];
      if (overrideVal !== undefined) {
        parsed = overrideVal;
      }
    }

    if (parsed === null) {
      const mapped = NUMBER_LOOKUP_0_TO_99[token];
      if (mapped !== undefined) {
        parsed = mapped;
      }
    }

    if (parsed !== null) {
      if (
        cueSinceLastNumber &&
        numbers.length > 0 &&
        numbers[numbers.length - 1] !== parsed
      ) {
        selfCorrected = true;
      }
      numbers.push(parsed);
      cueSinceLastNumber = false;
    }
  }

  return {
    numbers,
    finalNumber: numbers.length > 0 ? numbers[numbers.length - 1] : null,
    selfCorrected,
  };
}
