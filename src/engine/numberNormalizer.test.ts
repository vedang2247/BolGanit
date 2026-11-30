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
});

