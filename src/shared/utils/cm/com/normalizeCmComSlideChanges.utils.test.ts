import { describe, expect, it } from 'vitest';
import { Bool } from 'shared/enums';
import { normalizeCmComSlideChanges, isCmComSlideChangeMark } from './normalizeCmComSlideChanges.utils';
import { countCmComSlideChangesMarks, takeCmComSlideChangesMarks } from './takeCmComSlideChangesMarks.utils';

const mark = { t: 'старый', au: 7 };

describe('com slide changes jsonb boundary', () => {
  it('parses string-keyed jsonb namespaces into normalized marks', () => {
    const raw = {
      dl: 1000,
      sh: 0,
      '0': { w1l0: mark },
      '1': { w2l0: { t: 'второй', au: 8 } },
    };

    const sc = normalizeCmComSlideChanges(raw);

    expect(sc?.dl).toBe(1000);
    expect(sc?.sh).toBe(Bool.False);
    expect(sc?.[0]).toEqual({ w1l0: mark });
    expect(sc?.[1]).toEqual({ w2l0: { t: 'второй', au: 8 } });
    expect(takeCmComSlideChangesMarks(sc, 0)).toEqual({ w1l0: mark });
    expect(takeCmComSlideChangesMarks(sc, 1)).toEqual({ w2l0: { t: 'второй', au: 8 } });
    expect(countCmComSlideChangesMarks(sc)).toBe(2);
  });

  it('ignores unknown namespaces and malformed marks', () => {
    const raw = {
      dl: 1000,
      '2': { w1l0: mark },
      '0': { w1l0: { t: 5 }, w2l0: mark },
    };

    const sc = normalizeCmComSlideChanges(raw);

    expect(sc?.[2 as never]).toBeUndefined();
    expect(sc?.[0]).toEqual({ w2l0: mark });
    expect(isCmComSlideChangeMark(mark)).toBe(true);
    expect(isCmComSlideChangeMark({ t: 5 })).toBe(false);
    expect(isCmComSlideChangeMark({ t: 'старый', au: 'editor' })).toBe(false);
  });

  it('returns null for non-object raw values', () => {
    expect(normalizeCmComSlideChanges(null)).toBeNull();
    expect(normalizeCmComSlideChanges('text')).toBeNull();
  });
});
