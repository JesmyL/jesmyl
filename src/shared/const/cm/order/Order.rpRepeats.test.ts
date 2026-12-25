const comJson = {
  w: 1631945552830,
  n: 'Мосты',
  nl: [
    { '0': '    -1', '1': '4 4 -14 3', '2': '  4  -1  5', '4': '3 3 -13' },
    {
      '0': '  -1  -1  -1',
      '1': '4 -14 -14 -13',
      '2': '  -14 -1 -1  -15 -1',
      '4': '3 -13 -13 -14 -1',
      '5': '   /-1',
      '9': '-1',
      '10': '-13',
    },
  ],
  p: 7,
  al: ['b17'],
  t: [
    'давай посмотрим вдаль,\nтам вечный океан,\nи что не говори, мы все\nоднажды будем там.\nскажи, что нам делить?\nтонка у жизни нить,\nсмотри, там на кресте Иисус-\nОн учит нас любить-',
    'строить не стены, а мосты,\nсеять не пепел, а цветы.\nв сердце открыть Его мечту,\nи приносить в мир красоту',
    'и приносить в мир красоту',
    'и красоту',
    'в плену пустых обид\nдавай не будем жить,\nведь Бог забрал на крест наш стыд,\nОн учит нас любить.\nдавай оставим всё,\nвозьмём Его любовь,\nв глаза друг другу просто так\nдавай заглянем вновь.',
    'только Любовь нас услышит,\nтолько Она нас поймёт.\nНебо подвинет к нам ближе,\nи по воде проведёт.\nнас поведёт...',
  ],
  rp: [['/приносить в мир /', '', 'o=5&s&t=b17']],
  c: [
    'Am\nF/A\nG\nC E\nAm\nF/A\nG\nC E',
    'E Am F\nDm E\nAm F\nDm E',
    'F Dm G F Dm G\nCm Fm D# A# G# Fm G',
    'F Dm G\nG# Fm A#\nH G#m C#\nA F#m G#\nCm G#-Fm G',
    'Dm E',
  ],
  o: [
    { c: 0, k: 15, w: 6 },
    { c: 0, k: 39, p: [[1], [2], [2], [1, 7], [1], [1], [1], [2, 8]], t: 0, w: 0 },
    {
      c: 1,
      k: 94,
      p: [
        [-1, 5, 11],
        [5, 11],
        [5, 11],
        [4, 11],
      ],
      r: 2,
      t: 1,
      w: 1,
    },
    { c: 0, k: 39, p: [[2], [1], [2], [2, 8], [1], [1], [2], [1, 7]], t: 4, w: 2 },
    { a: 1, w: 3, _r: [{ '0:4a': 2, '0:4b': 2 }] },
    { c: 3, k: 80, w: 7 },
    {
      c: 3,
      k: 31,
      p: [
        [0, 9, 10],
        [0, 4, 9],
        [0, 10, 11],
        [0, 5, 9],
        [-2, 0, 4],
      ],
      t: 5,
      w: 4,
    },
    {
      a: 1,
      p: [
        [-1, 5, 11],
        [5, 11],
        [5, 11],
        [-2, 4],
      ],
      w: 5,
      _v: [0],
    },
    { a: 6, k: 88, w: 8 },
  ],
  am: {
    b17: {
      '0': [6],
      '31.3': [0],
      '46.3': [0, 4],
      '60.5': [1],
      '75.6': [1],
      '93.2': [2],
      '108.2': [2, 4],
      '124.3': [3],
      '139.4': [3, 0, 1],
      '155.8': [7],
      '185.5': [4],
      '215.6': '',
      '245.6': [5],
      '260.4': [5, 0, 1],
      '274.5': [8],
      '39.06': [0, 2],
      '53.96': [0, 6],
      '64.52': [1, 1],
      '68.19': [1, 2],
      '71.95': [1, 3],
      '79.55': [1, 1],
      '83.14': [1, 2],
      '86.97': [1, 3],
      '100.94': [2, 2],
      '104.74': [2, 3],
      '117.91': [2, 6],
      '121.58': [2, 7],
      '128.32': [3, 1],
      '131.98': [3, 2],
      '135.77': [3, 3],
      '143.16': [3, 1, 1],
      '146.97': [3, 2, 1],
      '150.78': [3, 3, 1],
      '192.97': [4, 1],
      '200.32': [4, 2],
      '207.79': [4, 3],
      '222.22': [4, 4],
      '224.86': '',
      '249.51': [5, 1],
      '253.27': [5, 2],
      '256.43': [5, 3],
      '264.27': [5, 1, 1],
      '268.13': [5, 2, 1],
      '271.39': [5, 3, 1],
    },
  },
};

import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { describe, expect, it } from 'vitest';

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
