import { describe, expect, it } from 'vitest';
import { CmAudioTail, IExportableCom, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { takeCmBroadcastSlides } from './takeCmBroadcastSlides.utils';

CmComOrders.getLangLocales = () => ({}) as LocaleDynamic<Langi>;

const realRule = (pattern: string, replaceTo: string) => [pattern, replaceTo, 'S&o=1;2;3;4;5;6;7;8&s&t=42f'] as never;

const com = new CmCom(
  {
    w: 1798305291696,
    n: 'Мяу-Гав оркестр',
    l: Langi.Ru,
    al: ['42f'],
    t: ['мяу гав га му\nмяу гав га му'],
    rp: [
      realRule('/мяу/g', '🐈мяу'),
      realRule('/гав/g', '🐶гав'),
      realRule('/га(?!в)/g', '🪿га'),
      realRule('/му/g', '🐮му'),
    ],
    o: [
      { c: 0, k: 39, t: 0, w: 1 },
      { c: 0, k: 94, t: 0, w: 2 },
    ],
  } as never as IExportableCom,
  null,
  null,
  Bool.False,
);

describe('takeCmBroadcastSlides real rp', () => {
  it.each<[string, CmAudioTail | nil]>([
    ['ordinary broadcast', null],
    ['broadcast with the real track', '42f' as CmAudioTail],
  ])('keeps symbol replacements in %s slides', (_, tail) => {
    const slides = takeCmBroadcastSlides(com, 0, tail);

    const allText = slides.map(slide => slide.text).join('\n');

    ['🐈Мяу', '🐶гав', '🪿га', '🐮му'].forEach(word => expect(allText).toContain(word));
  });
});
