import comJson from 'back/apps/cm/coms/+case/1631945552830.json';
import { describe, expect, it } from 'vitest';
import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';

const localeStub = {
  [DynLocaleKey.CmComKind]: {
    [CmComBlockKindKey.Enter]: 'Вступление',
    [CmComBlockKindKey.One]: 'Куплет',
    [CmComBlockKindKey.Final]: 'Финал',
  },
} as LocaleDynamic<Langi>;

CmComOrders.getLangLocales = () => localeStub;

const tailB17 = 'b17' as CmAudioTail;

const makeCom = (top: object) => new CmCom(top as never, null, null, Bool.False);

const expandLinesOf = (com: CmCom, ordw: number) =>
  com
    .makeExpandLines(undefined, { scope: CmComTextReplacementScope.SimpleText, tail: tailB17 })
    .filter(({ ord }) => (ord.wid as number) === ordw)
    .map(({ line }) => line);

describe('CmComOrder.repeatedText with rp layout changes', () => {
  it('renders the stored «Мосты» anchor copy without repeat markers', () => {
    const lines = expandLinesOf(makeCom(comJson), 5);

    expect(lines.join('\n')).not.toMatch(/[\\/]/);
    expect(lines).toContain('Строить не стены, а мосты,');
  });

  it('computes repeat regions over the replaced text', () => {
    const rule: CmComTextReplacementRule = ['/второй /', '', 'o=1&s&t=b17'];
    const com = makeCom({
      w: 1,
      m: 1,
      n: 'Тест',
      l: Langi.Ru,
      t: ['первый второй третий'],
      c: [],
      o: [{ w: 1, k: CmComBlockKindKey.One, t: 0, r: 2 }],
      al: [tailB17],
      rp: [rule],
    });

    const lines = expandLinesOf(com, 1);

    expect(lines.join('\n')).not.toMatch(/[\\/]/);
    expect(lines).toEqual(['Первый третий', 'Первый третий']);
  });

  it('keeps a repeated block balanced when a rule leaves consecutive spaces', () => {
    const rule: CmComTextReplacementRule = ['/приносить в мир/', ' ', 'o=1&s&t=b17'];
    const com = makeCom({
      w: 1,
      m: 1,
      n: 'Тест',
      l: Langi.Ru,
      t: [
        'строить не стены, а мосты,\nсеять не пепел, а цветы.\nв сердце открыть Его мечту,\nи приносить в мир красоту',
      ],
      c: [],
      o: [{ w: 1, k: CmComBlockKindKey.Two, t: 0, r: 2 }],
      al: [tailB17],
      rp: [rule],
    });

    const lines = expandLinesOf(com, 1);

    expect(lines.join('\n')).not.toMatch(/[\\/]/);
    expect(lines.filter(line => line.includes('Строить'))).toHaveLength(2);
    expect(lines.filter(line => line.includes('красоту'))).toHaveLength(2);
  });
});
