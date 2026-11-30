import {
  ENGLISH_ONES,
  ENGLISH_TENS,
  NUMBER_LOOKUP_0_TO_99,
} from '../data/numberLookup';

/** Result returned by `extractNumbers`. */
export interface ExtractedNumbersResult {
  numbers: number[];
  finalNumber: number | null;
  selfCorrected: boolean;
}

const CORRECTION_CUES: ReadonlySet<string> = new Set([
  'nahi',
  'naahi',
  'nahin',
  'नहीं',
  'नही',
  'नाही',
  'sorry',
  'no',
]);

/** Convert Devanagari digits (०-९) into ASCII digits (0-9). */
function convertDevanagariDigits(text: string): string {
  return text.replace(/[\u0966-\u096F]/g, (digit) =>
    String(digit.charCodeAt(0) - 0x0966),
  );
}

function isAllowedTranscriptChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  const isLowerAscii = code >= 0x61 && code <= 0x7a;
  const isDigit = code >= 0x30 && code <= 0x39;
  const isDevanagariWordChar =
    (code >= 0x0900 && code <= 0x0963) || (code >= 0x0971 && code <= 0x097f);
  const isSpace = ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r';
  return isLowerAscii || isDigit || isDevanagariWordChar || isSpace;
}

/** Normalize Unicode, lowercase, and strip punctuation while preserving Devanagari letters/marks. */
function tokenizeTranscript(rawText: string): string[] {
  const asciiDigits = convertDevanagariDigits(rawText.normalize('NFC'))
    // Drop ZWJ/ZWNJ so Marathi eyelash-ra conjuncts match standard Devanagari spellings.
    .replace(/[\u200C\u200D]/g, '')
    .toLowerCase();

  let cleaned = '';
  for (const ch of asciiDigits) {
    cleaned += isAllowedTranscriptChar(ch) ? ch : ' ';
  }

  return cleaned.trim().split(/\s+/).filter(Boolean);
}

/**
 * Deterministically extracts integers in 0..99 from multilingual math speech transcripts,
 * resolving digits, 2-word English compounds, Marathi/Hindi/English lookup words, and self-corrections.
 */
export function extractNumbers(rawText: string): ExtractedNumbersResult {
  if (!rawText.trim()) {
    return { numbers: [], finalNumber: null, selfCorrected: false };
  }

  const tokens = tokenizeTranscript(rawText);
  const numbers: number[] = [];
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
      const tens = ENGLISH_TENS[token];
      const ones = ENGLISH_ONES[tokens[i + 1]];
      if (tens !== undefined && ones !== undefined) {
        parsed = tens + ones;
        i += 1;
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

