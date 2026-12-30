import { describe, expect, it } from 'vitest';
import { Bool } from 'shared/enums';
import { normalizeCmComSlideChanges, isCmComSlideChangeMark } from './normalizeCmComSlideChanges.utils';
import { countCmComSlideChangesMarks, takeCmComSlideChangesMarks } from './takeCmComSlideChangesMarks.utils';
import { makeStoredCmComSlideChanges } from './makeStoredCmComSlideChanges.utils';

const legacyMark = { t: 'старый', x: 'старый слайд', au: 7 };
const mark = { t: 'старый', au: 7 };
const secondMark = { t: 'второй', au: 8 };

describe('com slide changes jsonb boundary', () => {
  it('parses letter-less stored keys into runtime o-ids and strips legacy x', () => {
    const raw = {
      dl: 1000,
      sh: 0,
      '0': { '1': legacyMark },
      '1': { o2l1w3: { t: 'второй', x: 'второй слайд', au: 8 } },
    };

    const sc = normalizeCmComSlideChanges(raw);

    expect(sc?.dl).toBe(1000);
    expect(sc?.sh).toBe(Bool.False);
    expect(sc?.[0]).toEqual({ o1: mark });
    expect(sc?.[1]).toEqual({ o2l1w3: secondMark });
    expect(takeCmComSlideChangesMarks(sc, 0)).toEqual({ o1: mark });
    expect(takeCmComSlideChangesMarks(sc, 1)).toEqual({ o2l1w3: secondMark });
    expect(countCmComSlideChangesMarks(sc)).toBe(2);
    expect(makeStoredCmComSlideChanges(sc)).toEqual({
      dl: 1000,
      sh: Bool.False,
      0: { '1': mark },
      1: { '2l1w3': secondMark },
    });
  });

  it('ignores unknown namespaces, malformed marks and bad keys', () => {
    const raw = {
      dl: 1000,
      '2': { '1': legacyMark },
      '0': { '1': { t: 5 }, '2': legacyMark, '3': { t: 'третий' }, w1l0: legacyMark },
    };

    const sc = normalizeCmComSlideChanges(raw);

    expect(sc).not.toHaveProperty('2');
    expect(sc?.[0]).toEqual({ o2: mark });
    expect(isCmComSlideChangeMark(legacyMark)).toBe(true);
    expect(isCmComSlideChangeMark(mark)).toBe(true);
    expect(isCmComSlideChangeMark({ t: 5 })).toBe(false);
    expect(isCmComSlideChangeMark({ t: 'старый', x: 5, au: 7 })).toBe(false);
    expect(isCmComSlideChangeMark({ t: 'старый' })).toBe(false);
    expect(isCmComSlideChangeMark({ t: 'старый', au: null })).toBe(false);
    expect(isCmComSlideChangeMark({ t: 'старый', au: true })).toBe(false);
  });

  it('keeps marks without x and with a string-login author', () => {
    const raw = {
      '0': { '1': { t: 'старый', au: 1 }, '2': { t: 'второй', au: 'editor' } },
      '1': { '3l1': { t: 'третий', au: 2 } },
    };

    const sc = normalizeCmComSlideChanges(raw);

    expect(sc?.[0]).toEqual({
      o1: { t: 'старый', au: 1 },
      o2: { t: 'второй', au: 'editor' },
    });
    expect(sc?.[1]).toEqual({ o3l1: { t: 'третий', au: 2 } });
    expect(takeCmComSlideChangesMarks(sc, 0)).toEqual({
      o1: { t: 'старый', au: 1 },
      o2: { t: 'второй', au: 'editor' },
    });
    expect(countCmComSlideChangesMarks(sc)).toBe(3);
    expect(isCmComSlideChangeMark({ t: 'старый', au: 1 })).toBe(true);
    expect(isCmComSlideChangeMark({ t: 'старый', au: 'editor' })).toBe(true);
  });

  it('keeps fractional anchor-family wid marks and omits l0', () => {
    const raw = {
      '0': { '6.04': legacyMark, '5.06r1': legacyMark, '5.06l1r1': legacyMark, '5.06l1r1w3': legacyMark },
    };

    const sc = normalizeCmComSlideChanges(raw);

    expect(sc?.[0]).toEqual({
      'o6.04': mark,
      'o5.06r1': mark,
      'o5.06l1r1': mark,
      'o5.06l1r1w3': mark,
    });
  });

  it('returns null for non-object raw values', () => {
    expect(normalizeCmComSlideChanges(null)).toBeNull();
    expect(normalizeCmComSlideChanges('text')).toBeNull();
  });
});
