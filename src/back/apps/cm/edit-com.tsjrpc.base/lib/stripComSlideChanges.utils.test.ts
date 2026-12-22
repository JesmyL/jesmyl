import { describe, expect, it } from 'vitest';
import { CmComMod, CmComWidZero, IExportableCom, Langi } from 'shared/api';
import { normalizeCmComSlideChanges } from 'shared/utils/cm/com/normalizeCmComSlideChanges.utils';
import { stripComSlideChanges } from './stripComSlideChanges.utils';

describe('stripComSlideChanges', () => {
  it('removes the sc key from a client com payload without mutating the source row', () => {
    const sc = normalizeCmComSlideChanges({ 0: { '1l2w3': { t: 'old', x: 'Old', au: 7 } } });
    const com: IExportableCom = {
      n: 'Тест',
      w: CmComWidZero,
      m: CmComMod.def,
      l: Langi.Ru,
      t: [],
      c: [],
      sc,
    };

    const payload = stripComSlideChanges(com);

    expect('sc' in payload).toBe(false);
    expect(payload.n).toBe('Тест');
    expect(com.sc).toBe(sc);
  });
});
