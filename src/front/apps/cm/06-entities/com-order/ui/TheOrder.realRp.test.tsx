import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { CmAudioTail, CmComTextReplacementScope, IExportableCom, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { TheCmComOrderTextReplacementProvider } from '../lib/TheTextReplacementProvider';
import { TheCmComOrder } from './TheOrder';

CmComOrders.getLangLocales = () => ({}) as LocaleDynamic<Langi>;

const realTop = {
  w: 1798305291696,
  n: 'Мяу-Гав оркестр',
  nl: [
    { 1: '-13 3 -13 3   -15', 2: '   4 -14   -13', 3: '      5', 4: '   -15 4 -1   -1', 5: '      5' },
    {
      1: '-13 -13 -13 -13   -15',
      2: '   -14 -14 -1   -1',
      3: '      -15',
      4: '   -14 -14 -1  -14 -1',
      5: '      -15',
      6: '  -14 -14 -14 -1  -14 -1',
      7: '      -15',
      8: '  -14 -14 -14 -1  -14 -1',
    },
  ],
  al: ['42f'],
  t: [
    'мяу мяу мяу мяу мяу\nгав гав гав гав гав\nга га га га га\nму му му му му\nмяу мяу мяу мяу мяу\nгав гав гав гав гав\nга га га га га га га га\nму му му му му',
    'мяу мяу мяу\nгав гав гав\nга га га га га\nму му му му му му му\nмяу мяу мяу мяу мяу мяу\nгав гав гав\nга га га\nму му му му му\nмяу мяу мяу\nгав гав гав гав\nга га га га га',
    'му му му му му\nмяу мяу мяу мяу мяу\nгав гав гав гав гав\nга га га га га\nму му му му му\nмяу мяу мяу мяу мяу\nгав гав гав гав гав гав гав гав\nга га га га га',
    'му му му\nмяу мяу мяу\nгав гав гав гав гав\nга га га га га га га\nму му му му му му\nмяу мяу мяу\nгав гав гав\nга га га га га\nму му му\nмяу мяу мяу мяу\nгав гав гав гав гав',
    'га га га га га\nму му му му му\nмяу мяу мяу мяу мяу\nгав гав гав гав гав\nга га га га га\nму му му му му\nмяу мяу мяу мяу мяу мяу мяу мяу\nгав гав гав гав гав',
    'га га га\nму му му\nмяу мяу мяу мяу мяу\nгав гав гав гав гав гав гав\nга га га га га га\nму му му\nмяу мяу мяу\nгав гав гав гав гав\nга га га\nму му му му\nмяу мяу мяу мяу мяу',
    'гав гав гав гав гав\nга га га га га\nму му му му му\nмяу мяу мяу мяу мяу\nгав гав гав гав гав\nга га га га га\nму му му му му му му му\nмяу мяу мяу мяу мяу',
    'гав гав гав\nга га га\nму му му му му\nмяу мяу мяу мяу мяу мяу мяу\nгав гав гав гав гав гав\nга га га\nму му му\nмяу мяу мяу мяу мяу\nгав гав гав\nга га га га\nму му му му му',
  ],
  rp: [
    ['/мяу/g', '🐈мяу', 'S&o=1;2;3;4;5;6;7;8&s&t=42f'],
    ['/гав/g', '🐶гав', 'S&o=1;2;3;4;5;6;7;8&s&t=42f'],
    ['/га(?!в)/g', '🪿га', 'S&o=1;2;3;4;5;6;7;8&s&t=42f'],
    ['/му/g', '🐮му', 'S&o=1;2;3;4;5;6;7;8&s&t=42f'],
  ],
  c: ['A'],
  o: [
    { c: 0, k: 39, t: 0, w: 1 },
    { c: 0, k: 94, t: 1, w: 2 },
    { c: 0, k: 39, t: 2, w: 3 },
    { c: 0, k: 94, t: 3, w: 4 },
    { c: 0, k: 39, t: 4, w: 5 },
    { c: 0, k: 94, t: 5, w: 6 },
    { c: 0, k: 39, t: 6, w: 7 },
    { c: 0, k: 94, t: 7, w: 8 },
  ],
} as never as IExportableCom;

const makeCom = () => new CmCom(realTop, null, null, Bool.False);
const replacedWords = ['🐈Мяу', '🐶гав', '🪿га', '🐮му'];

describe('real com rp on raw text before the readable-text converter', () => {
  it('keeps symbol replacements in the song page ord render', () => {
    const com = makeCom();
    const { container } = render(
      <TheCmComOrderTextReplacementProvider
        com={com}
        scope={CmComTextReplacementScope.SimpleText}
        tail={null}
      >
        <TheCmComOrder
          com={com}
          ord={com.orders![0]}
          ordi={0}
          chordVisibleVariant={ChordVisibleVariant.None}
        />
      </TheCmComOrderTextReplacementProvider>,
    );

    replacedWords.forEach(word => expect(container.textContent).toContain(word));
  });

  it.each<[string, CmComTextReplacementScope, CmAudioTail | nil]>([
    ['simple slides', CmComTextReplacementScope.SimpleText, null],
    ['track slides with the real tail', CmComTextReplacementScope.TrackSlides, '42f' as CmAudioTail],
  ])('keeps symbol replacements in %s', (_, scope, tail) => {
    const lines = makeCom().makeExpandLines(undefined, { scope, tail });

    expect(lines[0].line).toBe('🐈Мяу 🐈мяу 🐈мяу 🐈мяу 🐈мяу');
    expect(lines[1].line).toBe('🐶гав 🐶гав 🐶гав 🐶гав 🐶гав');
    expect(lines[2].line).toBe('🪿га 🪿га 🪿га 🪿га 🪿га');
    expect(lines[3].line).toBe('🐮му 🐮му 🐮му 🐮му 🐮му');
  });
});
