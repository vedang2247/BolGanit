import { describe, expect, it } from 'vitest';
import { NUMBER_LOOKUP_0_TO_99 } from '../data/numberLookup';
import { extractNumbers } from './numberNormalizer';

describe('NUMBER_LOOKUP_0_TO_99', () => {
  it('covers every integer from 0 to 99', () => {
    const present = new Set(Object.values(NUMBER_LOOKUP_0_TO_99));
    for (let n = 0; n <= 99; n += 1) {
      expect(present.has(n)).toBe(true);
    }
  });

  it('resolves all required phonetic and STT variants', () => {
    const expectedPairs: readonly [string, number][] = [
      ['pachees', 25],
      ['pachchis', 25],
      ['pachis', 25],
      ['panchvis', 25],
      ['terah', 13],
      ['tera', 13],
      ['char', 4],
      ['chaar', 4],
      ['sat', 7],
      ['saat', 7],
      ['paach', 5],
      ['paanch', 5],
      ['aath', 8],
      ['ath', 8],
      ['ek', 1],
      ['yek', 1],
      ['don', 2],
      ['do', 2],
      ['teen', 3],
      ['tin', 3],
      ['pastis', 35],
      ['paintees', 35],
      ['paintis', 35],
      ['trechalis', 43],
      ['tetalis', 43],
      ['tretalis', 43],
      ['trepann', 53],
      ['tirpan', 53],
      ['tirepan', 53],
      ['bechalis', 42],
      ['bayalis', 42],
      ['adatis', 38],
      ['adtis', 38],
      ['satra', 17],
      ['satrah', 17],
      ['pandhra', 15],
      ['pandrah', 15],
    ];

    for (const [word, expected] of expectedPairs) {
      expect(NUMBER_LOOKUP_0_TO_99[word]).toBe(expected);
    }
  });
});

describe('extractNumbers', () => {
  it('converts Devanagari digits and strips punctuation cleanly', () => {
    expect(extractNumbers('२५।')).toEqual({
      numbers: [25],
      finalNumber: 25,
      selfCorrected: false,
    });
    expect(extractNumbers('४२ - १७ = २५')).toEqual({
      numbers: [42, 17, 25],
      finalNumber: 25,
      selfCorrected: false,
    });
  });

  it('parses two-word and hyphenated English compounds', () => {
    expect(extractNumbers('Twenty five')).toEqual({
      numbers: [25],
      finalNumber: 25,
      selfCorrected: false,
    });
    expect(extractNumbers('thirty-five, maybe fifty three!')).toEqual({
      numbers: [35, 53],
      finalNumber: 53,
      selfCorrected: false,
    });
  });

  it('handles Marathi and Hindi Devanagari and Roman utterances', () => {
    expect(extractNumbers('पस्तिस')).toEqual({
      numbers: [35],
      finalNumber: 35,
      selfCorrected: false,
    });
    expect(extractNumbers('अड़तीस और पंद्रह तैंतालीस')).toEqual({
      numbers: [38, 15, 43],
      finalNumber: 43,
      selfCorrected: false,
    });
    expect(extractNumbers('उत्तर पंचवीस आहे')).toEqual({
      numbers: [25],
      finalNumber: 25,
      selfCorrected: false,
    });
    expect(extractNumbers('चौऱ्याहत्तर आणि नव्व्याण्णव')).toEqual({
      numbers: [74, 99],
      finalNumber: 99,
      selfCorrected: false,
    });
  });

  it('detects self-corrections only when a cue separates two different numbers', () => {
    expect(extractNumbers('35 nahi 25')).toEqual({
      numbers: [35, 25],
      finalNumber: 25,
      selfCorrected: true,
    });
    expect(extractNumbers('thirty five sorry twenty five')).toEqual({
      numbers: [35, 25],
      finalNumber: 25,
      selfCorrected: true,
    });
    expect(extractNumbers('पस्तीस नाही पंचवीस')).toEqual({
      numbers: [35, 25],
      finalNumber: 25,
      selfCorrected: true,
    });
    expect(extractNumbers('तैंतालीस नहीं तिरपन')).toEqual({
      numbers: [43, 53],
      finalNumber: 53,
      selfCorrected: true,
    });
    expect(extractNumbers('35 naahi no 25')).toEqual({
      numbers: [35, 25],
      finalNumber: 25,
      selfCorrected: true,
    });

    // Edge cases that are NOT self-corrections between two different numbers
    expect(extractNumbers('nahi 25')).toEqual({
      numbers: [25],
      finalNumber: 25,
      selfCorrected: false,
    });
    expect(extractNumbers('25 nahi')).toEqual({
      numbers: [25],
      finalNumber: 25,
      selfCorrected: false,
    });
    expect(extractNumbers('25 nahi 25')).toEqual({
      numbers: [25, 25],
      finalNumber: 25,
      selfCorrected: false,
    });
    expect(extractNumbers('35 25')).toEqual({
      numbers: [35, 25],
      finalNumber: 25,
      selfCorrected: false,
    });
  });

  it('returns empty result for empty or non-numeric speech and ignores numbers > 99', () => {
    expect(extractNumbers('   ')).toEqual({
      numbers: [],
      finalNumber: null,
      selfCorrected: false,
    });
    expect(extractNumbers('105 and 25')).toEqual({
      numbers: [25],
      finalNumber: 25,
      selfCorrected: false,
    });
  });

  it('converts Devanagari, Bengali, Gujarati, Odia, Tamil, and Telugu Unicode digits', () => {
    const scripts: readonly string[] = [
      '० १ २ ३ ४ ५ ६ ७ ८ ९', // Devanagari
      '০ ১ ২ ৩ ৪ ৫ ৬ ৭ ৮ ৯', // Bengali
      '૦ ૧ ૨ ૩ ૪ ૫ ૬ ૭ ૮ ૯', // Gujarati
      '୦ ୧ ୨ ୩ ୪ ୫ ୬ ୭ ୮ ୯', // Odia
      '௦ ௧ ௨ ௩ ௪ ௫ ௬ ௭ ௮ ௯', // Tamil
      '౦ ౧ ౨ ౩ ౪ ౫ ౬ ౭ ౮ ౯', // Telugu
    ];

    for (const digits of scripts) {
      expect(extractNumbers(digits).numbers).toEqual([
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
      ]);
    }

    expect(extractNumbers('২৫ ৩৫ ৪৩').numbers).toEqual([25, 35, 43]);
    expect(extractNumbers('૨૫ ૩૫ ૪૩').numbers).toEqual([25, 35, 43]);
    expect(extractNumbers('୨୫ ୩୫ ୪୩').numbers).toEqual([25, 35, 43]);
    expect(extractNumbers('௨௫ ௩௫ ௪௩').numbers).toEqual([25, 35, 43]);
    expect(extractNumbers('౨౫ ౩౫ ౪౩').numbers).toEqual([25, 35, 43]);
  });

  it('parses two-word Tamil and Telugu compounds and applies language overrides', () => {
    expect(extractNumbers('முப்பத்து ஐந்து', 'ta').finalNumber).toBe(35);
    expect(extractNumbers('muppathu aindhu', 'ta').finalNumber).toBe(35);
    expect(extractNumbers('ముప్పై ఐదు', 'te').finalNumber).toBe(35);
    expect(extractNumbers('muppai aidu', 'te').finalNumber).toBe(35);

    expect(extractNumbers('sattar be', 'gu').numbers).toEqual([17, 2]);
    expect(extractNumbers('sattar', 'hi').finalNumber).toBe(70);
    expect(extractNumbers('naa', 'or').finalNumber).toBe(9);
  });

  it('detects regional self-correction cues across Tamil, Telugu, Odia, Bengali, and Gujarati', () => {
    const cues: readonly string[] = [
      '35 illai 25',
      '35 இல்லை 25',
      '35 ledu 25',
      '35 లేదు 25',
      '35 na 25',
      '35 ନା 25',
      '35 না 25',
      '35 nathi 25',
      '35 નથી 25',
    ];

    for (const utterance of cues) {
      expect(extractNumbers(utterance)).toEqual({
        numbers: [35, 25],
        finalNumber: 25,
        selfCorrected: true,
      });
    }

    // Bengali "নয়" (9) must remain a number, not trigger a false correction cue
    expect(extractNumbers('35 নয় 25', 'bn')).toEqual({
      numbers: [35, 9, 25],
      finalNumber: 25,
      selfCorrected: false,
    });
  });

  it('parses hyphenated/spaced English numbers and "no"/"wait"/"sorry" cues cleanly', () => {
    expect(
      extractNumbers(
        'thirty-five, thirty five, twenty five, forty three, fifty three',
        'en',
      ).numbers,
    ).toEqual([35, 35, 25, 43, 53]);

    expect(extractNumbers('forty wait thirty five', 'en')).toEqual({
      numbers: [40, 35],
      finalNumber: 35,
      selfCorrected: true,
    });
    expect(extractNumbers('forty no thirty five', 'en')).toEqual({
      numbers: [40, 35],
      finalNumber: 35,
      selfCorrected: true,
    });
    expect(extractNumbers('43 sorry 53', 'en')).toEqual({
      numbers: [43, 53],
      finalNumber: 53,
      selfCorrected: true,
    });
  });
});

