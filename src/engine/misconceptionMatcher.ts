import { QUESTION_BY_ID } from '../data/questions';
import type { Language, MatchedTag, QuestionId } from '../types/models';
import { extractNumbers } from './numberNormalizer';

/** Result returned by `checkInitialAnswer`. */
export interface InitialAnswerCheckResult {
  isExpected: boolean;
  extractedNumbers: number[];
  finalNumber: number | null;
  selfCorrected: boolean;
}

/** Result returned by `matchMisconception`. */
export interface MisconceptionMatchResult {
  tag: MatchedTag;
  numbers: number[];
  selfCorrected: boolean;
}

/**
 * Finds the index in `nums` where `pattern` finishes matching as an ordered subsequence
 * starting at or after `startIndex`, or `-1` if not found.
 */
function findSubsequenceEndIndex(
  nums: readonly number[],
  pattern: readonly number[],
  startIndex = 0,
): number {
  if (pattern.length === 0) {
    return startIndex - 1;
  }

  let patternIdx = 0;
  for (let i = startIndex; i < nums.length; i += 1) {
    if (nums[i] === pattern[patternIdx]) {
      patternIdx += 1;
      if (patternIdx === pattern.length) {
        return i;
      }
    }
  }

  return -1;
}

function hasSubsequence(
  nums: readonly number[],
  pattern: readonly number[],
): boolean {
  return findSubsequenceEndIndex(nums, pattern) !== -1;
}

function hasOrderedSubsequences(
  nums: readonly number[],
  first: readonly number[],
  second: readonly number[],
): boolean {
  const firstEnd = findSubsequenceEndIndex(nums, first);
  if (firstEnd === -1) {
    return false;
  }
  return findSubsequenceEndIndex(nums, second, firstEnd + 1) !== -1;
}

/**
 * Evaluates a child's initial spoken response against the deterministic expected answer
 * for the given question.
 */
export function checkInitialAnswer(
  questionId: QuestionId,
  initialText: string,
  lang?: Language,
): InitialAnswerCheckResult {
  const { numbers, finalNumber, selfCorrected } = extractNumbers(
    initialText,
    lang,
  );
  const expected = QUESTION_BY_ID[questionId].expectedAnswer;

  return {
    isExpected: finalNumber === expected,
    extractedNumbers: numbers,
    finalNumber,
    selfCorrected,
  };
}

/**
 * Classifies a child's initial and follow-up transcripts using deterministic,
 * rule-based number and ordered-subsequence matching. Falls back conservatively to
 * `'Unclear, needs teacher'` whenever no exact rule matches.
 */
export function matchMisconception(
  questionId: QuestionId,
  initialText: string,
  followUpText: string,
  lang?: Language,
): MisconceptionMatchResult {
  const initial = extractNumbers(initialText, lang);
  const followUp = extractNumbers(followUpText, lang);
  const numbers = [...initial.numbers, ...followUp.numbers];
  const selfCorrected = initial.selfCorrected || followUp.selfCorrected;
  const expected = QUESTION_BY_ID[questionId].expectedAnswer;

  if (initial.finalNumber === expected && followUpText.trim() === '') {
    return {
      tag: 'Expected',
      numbers,
      selfCorrected,
    };
  }

  if (questionId === 'Q1') {
    const isSubtractedSmallerFromBigger =
      initial.finalNumber === 35 ||
      followUp.finalNumber === 35 ||
      (hasSubsequence(numbers, [4, 1, 3]) && hasSubsequence(numbers, [7, 2, 5]));

    if (isSubtractedSmallerFromBigger) {
      return {
        tag: 'subtracted smaller from bigger',
        numbers,
        selfCorrected,
      };
    }
  } else if (questionId === 'Q2') {
    const isForgotToCarry =
      initial.finalNumber === 43 ||
      followUp.finalNumber === 43 ||
      hasOrderedSubsequences(numbers, [8, 5, 13], [3, 1, 4]) ||
      hasOrderedSubsequences(numbers, [8, 5, 3], [3, 1, 4]);

    if (isForgotToCarry) {
      return {
        tag: 'forgot to carry',
        numbers,
        selfCorrected,
      };
    }
  } else if (questionId === 'Q3') {
    if (initial.finalNumber === 3 || followUp.finalNumber === 3) {
      return {
        tag: 'read ones digit',
        numbers,
        selfCorrected,
      };
    }
  }

  return {
    tag: 'Unclear, needs teacher',
    numbers,
    selfCorrected,
  };
}
