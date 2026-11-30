import type {
  Language,
  MisconceptionTag,
  QuestionId,
  QuestionSpec,
  SpokenPrompt,
  SystemPrompts,
} from '../types/models';
import { LANGUAGES } from './languages';

function buildQuestionPrompts(
  questionId: QuestionId,
): Record<Language, SpokenPrompt> {
  return {
    mr: LANGUAGES.mr.prompts[questionId],
    hi: LANGUAGES.hi.prompts[questionId],
    en: LANGUAGES.en.prompts[questionId],
    ta: LANGUAGES.ta.prompts[questionId],
    te: LANGUAGES.te.prompts[questionId],
    or: LANGUAGES.or.prompts[questionId],
    bn: LANGUAGES.bn.prompts[questionId],
    gu: LANGUAGES.gu.prompts[questionId],
  };
}

/**
 * Ordered diagnostic items for Child mode.
 * Q3 deliberately displays only "53" (no tens-bundle visual) so place-value reasoning is not scaffolded away.
 */
export const QUESTIONS: readonly QuestionSpec[] = [
  {
    id: 'Q1',
    displayText: '42 - 17',
    expectedAnswer: 25,
    prompts: buildQuestionPrompts('Q1'),
  },
  {
    id: 'Q2',
    displayText: '38 + 15',
    expectedAnswer: 53,
    prompts: buildQuestionPrompts('Q2'),
  },
  {
    id: 'Q3',
    displayText: '53',
    expectedAnswer: 5,
    prompts: buildQuestionPrompts('Q3'),
  },
] as const;

/** Lookup map for accessing a question spec by its QuestionId. */
export const QUESTION_BY_ID: Record<QuestionId, QuestionSpec> = {
  Q1: QUESTIONS[0],
  Q2: QUESTIONS[1],
  Q3: QUESTIONS[2],
};

function buildSystemPrompts(lang: Language): SystemPrompts {
  const { followUp, retry, finish } = LANGUAGES[lang].prompts;
  return { followUp, retry, finish };
}

/** Spoken follow-up, retry, and completion prompts per language (derived from `LANGUAGES`). */
export const PROMPTS: Record<Language, SystemPrompts> = {
  mr: buildSystemPrompts('mr'),
  hi: buildSystemPrompts('hi'),
  en: buildSystemPrompts('en'),
  ta: buildSystemPrompts('ta'),
  te: buildSystemPrompts('te'),
  or: buildSystemPrompts('or'),
  bn: buildSystemPrompts('bn'),
  gu: buildSystemPrompts('gu'),
};

/** Concise, one-line English reteach guidance shown to teachers for non-expected tags. */
export const RETEACH_TIPS: Record<MisconceptionTag, string> = {
  'subtracted smaller from bigger': 'Unbundle one ten before subtracting ones.',
  'forgot to carry': 'Carry one ten when ones pass 9.',
  'read ones digit': 'Group 53 into five tens and three ones.',
  'Unclear, needs teacher': 'Listen to the audio and ask the child to walk through one step.',
};
