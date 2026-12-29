import { render } from '@testing-library/react';
import { StrRegExp } from 'regexpert';
import { describe, expect, it } from 'vitest';
import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import {
  CmAudioTail,
  CmComMod,
  CmComOrderWid,
  CmComTextReplacementRule,
  CmComTextReplacementScope,
  CmComWid,
  IExportableCom,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { TheCmComOrderTextReplacementProvider } from '../lib/TheTextReplacementProvider';
import { takeCmComOrderTextReplacementOrDefault } from '../lib/textReplacement';
import { TheCmComOrder } from './TheOrder';

CmComOrders.getLangLocales = () => ({}) as LocaleDynamic<Langi>;

const comw = 1517836994000 as CmComWid;
const ordw = 11 as CmComOrderWid;
const tail = 'aaa' as CmAudioTail;

const rule = (regExp: StrRegExp, replaceTo: string, options: string): CmComTextReplacementRule => [
  regExp,
  replaceTo,
  options,
];

const makeTop = (rp: CmComTextReplacementRule[] | nil): IExportableCom => ({
  w: comw,
  n: 'Тестовый ком',
  l: Langi.Ru,
  m: CmComMod.def,
  al: [tail],
  rp,
  t: ['мой кот серый'],
  o: [{ c: 0, t: 0, w: ordw }],
  c: [],
});

const makeCom = (rp: CmComTextReplacementRule[] | nil) => new CmCom(makeTop(rp), null, null, Bool.False);

const renderOrder = (com: CmCom) =>
  render(
    <TheCmComOrder
      com={com}
      ord={com.orders![0]}
      ordi={0}
      chordVisibleVariant={ChordVisibleVariant.None}
    />,
  );

const renderOrderInTrackProvider = (com: CmCom) =>
  render(
    <TheCmComOrderTextReplacementProvider
      com={com}
      scope={CmComTextReplacementScope.TrackSlides}
      tail={tail}
    >
      <TheCmComOrder
        com={com}
        ord={com.orders![0]}
        ordi={0}
        chordVisibleVariant={ChordVisibleVariant.None}
      />
    </TheCmComOrderTextReplacementProvider>,
  );

describe('TheCmComOrder text replacement default', () => {
  it('renders the SimpleText-replaced text without a provider', () => {
    const { container } = renderOrder(makeCom([rule('/кот/g', 'пёс', `o=${ordw}&s`)]));

    expect(container.textContent).toContain('пёс');
    expect(container.textContent).not.toContain('кот');
  });

  it('applies rp rules to the raw text before the readable-text converter', () => {
    const { container } = renderOrder(makeCom([rule('/^мой/g', 'твой', `o=${ordw}&s`)]));

    expect(container.textContent).toContain('Твой');
    expect(container.textContent).not.toContain('мой');
  });

  it('renders raw text when the com has no rp rules', () => {
    const { container } = renderOrder(makeCom(null));

    expect(container.textContent).toContain('кот');
    expect(container.textContent).not.toContain('пёс');
  });

  it('lets an explicit TrackSlides provider override the SimpleText default', () => {
    const com = makeCom([rule('/кот/g', 'пёс', `o=${ordw}&s`), rule('/кот/g', 'волк', `o=${ordw}&t=${tail}`)]);

    const { container } = renderOrderInTrackProvider(com);

    expect(container.textContent).toContain('волк');
    expect(container.textContent).not.toContain('пёс');
    expect(container.textContent).not.toContain('кот');
  });
});

describe('takeCmComOrderTextReplacementOrDefault', () => {
  it('returns null when the com has no rp rules', () => {
    expect(takeCmComOrderTextReplacementOrDefault(makeCom(null))).toBeNull();
  });

  it('returns null when the rp rules list is empty', () => {
    expect(takeCmComOrderTextReplacementOrDefault(makeCom([]))).toBeNull();
  });

  it('returns the SimpleText render value for a com with rp rules', () => {
    const rules = [rule('/кот/g', 'пёс', `o=${ordw}&s`)];

    expect(takeCmComOrderTextReplacementOrDefault(makeCom(rules))).toEqual({
      comw,
      m: CmComMod.def,
      rules,
      scope: CmComTextReplacementScope.SimpleText,
      tail: null,
    });
  });
});
