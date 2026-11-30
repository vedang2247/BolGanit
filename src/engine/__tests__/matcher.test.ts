import { describe, expect, it } from 'vitest';
import {
  checkInitialAnswer,
  matchMisconception,
} from '../misconceptionMatcher';
import { extractNumbers } from '../numberNormalizer';

describe('misconceptionMatcher', () => {
  it('1. Q1 Marathi Roman matches subtracted smaller from bigger', () => {
    const result = matchMisconception(
      'Q1',
      '35',
      'chaar madhun ek gele, teen rahile. Sat madhun don gele, paach rahile',
    );
    expect(result.tag).toBe('subtracted smaller from bigger');
    expect(result.numbers).toEqual([35, 4, 1, 3, 7, 2, 5]);
  });

  it('2. Q1 Hindi Roman matches subtracted smaller from bigger', () => {
    const result = matchMisconception(
      'Q1',
      'paintis',
      'chaar mein se ek gaya, teen bacha. Saat mein se do gaye, paanch bacha',
    );
    expect(result.tag).toBe('subtracted smaller from bigger');
    expect(result.numbers).toEqual([35, 4, 1, 3, 7, 2, 5]);
  });

  it('3. Q1 Devanagari matches subtracted smaller from bigger', () => {
    const result = matchMisconception(
      'Q1',
      'पस्तीस',
      'चार मधून एक गेले तीन राहिले सात मधून दोन गेले पाच राहिले',
    );
    expect(result.tag).toBe('subtracted smaller from bigger');
    expect(result.numbers).toEqual([35, 4, 1, 3, 7, 2, 5]);
  });

  it('4. Q1 initial 35 with non-numeric follow-up still matches subtracted smaller from bigger', () => {
    const result = matchMisconception('Q1', '35', 'mala mahit nahi');
    expect(result.tag).toBe('subtracted smaller from bigger');
    expect(result.numbers).toEqual([35]);
  });

  it('5. Q2 Marathi Roman matches forgot to carry', () => {
    const result = matchMisconception(
      'Q2',
      '43',
      'aath ani paach tera, teen lihile; teen ani ek char',
    );
    expect(result.tag).toBe('forgot to carry');
    expect(result.numbers).toEqual([43, 8, 5, 13, 3, 3, 1, 4]);
  });

  it('6. Q2 expected "53" and "trepann" return Expected', () => {
    expect(checkInitialAnswer('Q2', '53').isExpected).toBe(true);
    expect(checkInitialAnswer('Q2', 'trepann').isExpected).toBe(true);
    expect(matchMisconception('Q2', '53', '').tag).toBe('Expected');
    expect(matchMisconception('Q2', 'trepann', '').tag).toBe('Expected');
  });

  it('7. Q3 "teen" returns read ones digit and "paach" returns Expected', () => {
    expect(matchMisconception('Q3', 'teen', '').tag).toBe('read ones digit');
    expect(matchMisconception('Q3', 'paach', '').tag).toBe('Expected');
  });

  it('8. Unclear Q1 input returns Unclear, needs teacher', () => {
    const result = matchMisconception('Q1', '12', 'kuch nahi');
    expect(result.tag).toBe('Unclear, needs teacher');
    expect(result.numbers).toEqual([12]);
  });

  it('9. Self-correction "chalis nahi paintis" sets selfCorrected: true and finalNumber: 35', () => {
    const normalized = extractNumbers('chalis nahi paintis');
    expect(normalized).toEqual({
      numbers: [40, 35],
      finalNumber: 35,
      selfCorrected: true,
    });

    const initialCheck = checkInitialAnswer('Q1', 'chalis nahi paintis');
    expect(initialCheck).toEqual({
      isExpected: false,
      extractedNumbers: [40, 35],
      finalNumber: 35,
      selfCorrected: true,
    });

    const match = matchMisconception('Q1', 'chalis nahi paintis', '');
    expect(match).toEqual({
      tag: 'subtracted smaller from bigger',
      numbers: [40, 35],
      selfCorrected: true,
    });
  });

  it('matches Q1 and Q2 ordered subsequences even without finalNumber 35 or 43', () => {
    expect(
      matchMisconception(
        'Q1',
        'pata nahi',
        'chaar madhun ek gele teen rahile, sat madhun don gele paach rahile',
      ).tag,
    ).toBe('subtracted smaller from bigger');

    expect(
      matchMisconception(
        'Q2',
        'pata nahi',
        'aath ani paach tera, teen lihile; teen ani ek char',
      ).tag,
    ).toBe('forgot to carry');

    expect(
      matchMisconception(
        'Q2',
        'pata nahi',
        'aath aur paanch teen, phir teen aur ek chaar',
      ).tag,
    ).toBe('forgot to carry');

    // [8, 5, 3, 1, 4] lacks the repeated [3, 1, 4] after [8, 5, 3]
    expect(
      matchMisconception('Q2', '', '8 5 3 1 4').tag,
    ).toBe('Unclear, needs teacher');
  });
});
