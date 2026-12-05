import { CmAudioTail, CmComTextReplacementRule, IExportableCom } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { takeCmComTextReplacementSearchBranch } from './com-rp-search-branches.utils';

const tail = (value: string) => value as CmAudioTail;

const makeCom = ({
  w = 10,
  rp,
  texts = ['кот'],
  audio,
  orders,
}: {
  w?: number;
  rp?: CmComTextReplacementRule[];
  texts?: string[];
  audio?: CmAudioTail[];
  orders?: { w: number; t?: number }[];
} = {}) =>
  ({
    w,
    m: 20,
    t: texts,
    al: audio,
    o: orders ?? texts.map((_, texti) => ({ w: texti + 1, t: texti })),
    rp,
  }) as unknown as IExportableCom;

const takeStageTexts = (com: IExportableCom) =>
  Array.from({ length: 10 }, (_, stagei) => takeCmComTextReplacementSearchBranch(com, stagei))
    .filter(branch => branch !== null)
    .map(branch => branch.texts);

describe('takeCmComTextReplacementSearchBranch', () => {
  it('returns no stages for coms without replacement rules', () => {
    expect(takeStageTexts(makeCom())).toEqual([]);
    expect(takeStageTexts(makeCom({ rp: [] }))).toEqual([]);
  });

  it('applies simple-text scope rules to the owner order block', () => {
    const com = makeCom({ w: 11, rp: [['/кот/g', 'пёс', 'o=1&s=1']] });

    expect(takeCmComTextReplacementSearchBranch(com, 0)).toEqual({ texts: ['пёс'] });
    expect(takeCmComTextReplacementSearchBranch(com, 1)).toBeNull();
  });

  it('enumerates audio tails as stages after the simple-text stage', () => {
    const com = makeCom({
      w: 12,
      audio: [tail('aaa'), tail('bbb')],
      orders: [{ w: 1, t: 0 }],
      rp: [['/кот/g', 'пёс', 'o=1&s=2&t=bbb']],
    });

    expect(takeStageTexts(com)).toEqual([['кот'], ['кот'], ['пёс']]);
    expect(takeCmComTextReplacementSearchBranch(com, 3)).toBeNull();
  });

  it('has a single stage when audio is missing or empty', () => {
    const missingAudio = makeCom({ w: 16, rp: [['/кот/g', 'пёс', 'o=1&s=1']] });
    const emptyAudio = makeCom({ w: 17, audio: [], rp: [['/кот/g', 'пёс', 'o=1&s=1']] });

    expect(takeStageTexts(missingAudio)).toEqual([['пёс']]);
    expect(takeStageTexts(emptyAudio)).toEqual([['пёс']]);
  });

  it('never applies disabled rules', () => {
    const com = makeCom({ w: 13, rp: [['/кот/g', 'пёс', 'o=1&s=1&D']] });

    expect(takeStageTexts(com)).toEqual([['кот']]);
  });

  it('leaves text unchanged when the rule is bound to another order', () => {
    const com = makeCom({ w: 14, orders: [{ w: 1, t: 0 }], rp: [['/кот/g', 'пёс', 'o=2&s=1']] });

    expect(takeStageTexts(com)).toEqual([['кот']]);
  });

  it('leaves orphan text-pool entries unchanged', () => {
    const com = makeCom({
      w: 15,
      texts: ['сирота', 'кот'],
      orders: [{ w: 1, t: 1 }],
      rp: [['/кот/g', 'пёс', 'o=1&s=1']],
    });

    expect(takeStageTexts(com)).toEqual([['сирота', 'пёс']]);
  });

  it('applies the replacement chain separately for every order block of a text pool', () => {
    const com = makeCom({
      w: 21,
      texts: ['служебный', 'влюблён прошлое'],
      orders: [
        { w: 3, t: 1 },
        { w: 11, t: 1 },
      ],
      rp: [
        ['/влюблён/g', 'прощён', 'o=3;6;7;9&s=1'],
        ['/влюблён/g', 'спасён', 'o=6.11;7.11;9.11;11&s=1'],
      ],
    });

    expect(takeCmComTextReplacementSearchBranch(com, 0)).toEqual({
      texts: ['служебный', 'прощён прошлое', 'спасён прошлое'],
    });
  });

  it('dedupes identical replaced texts within a text pool keeping the first occurrence', () => {
    const com = makeCom({
      w: 22,
      texts: ['кот'],
      orders: [
        { w: 1, t: 0 },
        { w: 2, t: 0 },
      ],
      rp: [['/кот/g', 'пёс', 'o=1;2&s=1']],
    });

    expect(takeCmComTextReplacementSearchBranch(com, 0)).toEqual({ texts: ['пёс'] });
  });
});
