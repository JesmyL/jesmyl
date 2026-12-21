import { describe, expect, it } from 'vitest';
import { Bool } from 'shared/enums';
import { normalizeCmComSlideChanges, isCmComSlideChangeMark } from './normalizeCmComSlideChanges.utils';
import { countCmComSlideChangesMarks, takeCmComSlideChangesMarks } from './takeCmComSlideChangesMarks.utils';

const mark = { t: 'старый', x: 'старый слайд', au: 7 };

describe('com slide changes jsonb boundary', () => {
  it('parses string-keyed jsonb namespaces into normalized marks', () => {
    const raw = {
      dl: 1000,
      sh: 0,
      '0': { w1l0: mark },
      '1': { w2l0: { t: 'второй', x: 'второй слайд', au: 8 } },
    };

    const sc = normalizeCmComSlideChanges(raw);

    expect(sc?.dl).toBe(1000);
    expect(sc?.sh).toBe(Bool.False);
    expect(sc?.[0]).toEqual({ w1l0: mark });
    expect(sc?.[1]).toEqual({ w2l0: { t: 'второй', x: 'второй слайд', au: 8 } });
    expect(takeCmComSlideChangesMarks(sc, 0)).toEqual({ w1l0: mark });
    expect(takeCmComSlideChangesMarks(sc, 1)).toEqual({ w2l0: { t: 'второй', x: 'второй слайд', au: 8 } });
    expect(countCmComSlideChangesMarks(sc)).toBe(2);
  });

  it('ignores unknown namespaces and malformed marks', () => {
    const raw = {
      dl: 1000,
      '2': { w1l0: mark },
      '0': { w1l0: { t: 5 }, w2l0: mark, w3l0: { t: 'третий' } },
    };

    const sc = normalizeCmComSlideChanges(raw);

    expect(sc).not.toHaveProperty('2');
    expect(sc?.[0]).toEqual({ w2l0: mark });
    expect(isCmComSlideChangeMark(mark)).toBe(true);
    expect(isCmComSlideChangeMark({ t: 5 })).toBe(false);
    expect(isCmComSlideChangeMark({ t: 'старый', x: 5, au: 7 })).toBe(false);
    expect(isCmComSlideChangeMark({ t: 'старый' })).toBe(false);
    expect(isCmComSlideChangeMark({ t: 'старый', au: null })).toBe(false);
    expect(isCmComSlideChangeMark({ t: 'старый', au: true })).toBe(false);
  });

  it('keeps legacy marks without x and with a string-login author', () => {
    const raw = {
      '0': { w1l0: { t: 'старый', au: 1 }, w2l0: { t: 'второй', au: 'editor' } },
      '1': { w3l0: { t: 'третий', au: 2 } },
    };

    const sc = normalizeCmComSlideChanges(raw);

    expect(sc?.[0]).toEqual({
      w1l0: { t: 'старый', au: 1 },
      w2l0: { t: 'второй', au: 'editor' },
    });
    expect(sc?.[1]).toEqual({ w3l0: { t: 'третий', au: 2 } });
    expect(takeCmComSlideChangesMarks(sc, 0)).toEqual({
      w1l0: { t: 'старый', au: 1 },
      w2l0: { t: 'второй', au: 'editor' },
    });
    expect(countCmComSlideChangesMarks(sc)).toBe(3);
    expect(isCmComSlideChangeMark({ t: 'старый', au: 1 })).toBe(true);
    expect(isCmComSlideChangeMark({ t: 'старый', au: 'editor' })).toBe(true);
  });

  it('keeps fractional anchor-family wid marks', () => {
    const raw = {
      '0': { 'w6.04l0': mark, 'w5.06l0r1': mark, 'w5.06l1r1': mark },
    };

    const sc = normalizeCmComSlideChanges(raw);

    expect(sc?.[0]).toEqual({ 'w6.04l0': mark, 'w5.06l0r1': mark, 'w5.06l1r1': mark });
  });

  it('returns null for non-object raw values', () => {
    expect(normalizeCmComSlideChanges(null)).toBeNull();
    expect(normalizeCmComSlideChanges('text')).toBeNull();
  });
});
