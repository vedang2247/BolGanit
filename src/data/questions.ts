import type {
  Language,
  MisconceptionTag,
  QuestionId,
  QuestionSpec,
  SystemPrompts,
} from '../types/models';

/**
 * Ordered diagnostic items for Child mode.
 * Q3 deliberately displays only "53" (no tens-bundle visual) so place-value reasoning is not scaffolded away.
 */
export const QUESTIONS: readonly QuestionSpec[] = [
  {
    id: 'Q1',
    displayText: '42 - 17',
    expectedAnswer: 25,
    prompts: {
      mr: {
        devanagari: 'बेचाळीस मधून सतरा गेले तर किती राहिले?',
        roman: 'Bechalis madhun satra gele tar kiti rahile?',
      },
      hi: {
        devanagari: 'बयालीस में से सत्रह गए तो कितने बचे?',
        roman: 'Bayalis mein se satrah gaye toh kitne bache?',
      },
    },
  },
  {
    id: 'Q2',
    displayText: '38 + 15',
    expectedAnswer: 53,
    prompts: {
      mr: {
        devanagari: 'अडतीस आणि पंधरा मिळून किती होतात?',
        roman: 'Adatis ani pandhra milun kiti hotat?',
      },
      hi: {
        devanagari: 'अड़तीस और पंद्रह मिलाकर कितने हुए?',
        roman: 'Adtis aur pandrah milake kitne hue?',
      },
    },
  },
  {
    id: 'Q3',
    displayText: '53',
    expectedAnswer: 5,
    prompts: {
      mr: {
        devanagari: 'त्रेपन्न मध्ये किती दशक आहेत?',
        roman: 'Trepanna madhe kiti dashak aahet?',
      },
      hi: {
        devanagari: 'तिरपन में कितनी दहाई हैं?',
        roman: 'Tirpan mein kitni dahai hain?',
      },
    },
  },
] as const;

/** Lookup map for accessing a question spec by its QuestionId. */
export const QUESTION_BY_ID: Record<QuestionId, QuestionSpec> = {
  Q1: QUESTIONS[0],
  Q2: QUESTIONS[1],
  Q3: QUESTIONS[2],
};

/** Spoken follow-up, retry, and completion prompts per language (Devanagari + Roman fallback). */
export const PROMPTS: Record<Language, SystemPrompts> = {
  mr: {
    followUp: {
      devanagari: 'तू हे कसे केलेस, सांगशील का?',
      roman: 'Tu he kase keles, sangshil ka?',
    },
    retry: {
      devanagari: 'पुन्हा एकदा सांगशील का?',
      roman: 'Punha ekda sangshil ka?',
    },
    finish: {
      devanagari: 'छान, आता टीचरला फोन दे.',
      roman: 'Chhan, ata teacher la phone de.',
    },
  },
  hi: {
    followUp: {
      devanagari: 'तुमने यह कैसे किया, ज़रा बताओ?',
      roman: 'Tumne yeh kaise kiya, zara batao?',
    },
    retry: {
      devanagari: 'एक बार फिर बोलो ना?',
      roman: 'Ek baar phir bolo na?',
    },
    finish: {
      devanagari: 'शाबाश, अब टीचर को फोन दे दो.',
      roman: 'Shabash, ab teacher ko phone de do.',
    },
  },
};

/** Concise, one-line English reteach guidance shown to teachers for non-expected tags. */
export const RETEACH_TIPS: Record<MisconceptionTag, string> = {
  'subtracted smaller from bigger': 'Unbundle one ten before subtracting ones.',
  'forgot to carry': 'Carry one ten when ones pass 9.',
  'read ones digit': 'Group 53 into five tens and three ones.',
  'Unclear, needs teacher': 'Listen to the audio and ask the child to walk through one step.',
};
