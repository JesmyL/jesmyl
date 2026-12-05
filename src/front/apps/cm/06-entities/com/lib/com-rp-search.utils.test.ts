import { CmAudioTail, CmComTextReplacementRule, CmComWid, IExportableCom } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { takeCmComTextReplacementSearchs } from './com-rp-search.utils';

const tail = (value: string) => value as CmAudioTail;

const rawSearch = (w: number, rate: number): { rate: number; item: { w: CmComWid } } => ({
  rate,
  item: { w: w as CmComWid },
});

const makeCom = (
  w: number,
  {
    rp,
    texts = ['кот'],
    audio,
    orders,
  }: {
    rp?: CmComTextReplacementRule[];
    texts?: string[];
    audio?: CmAudioTail[];
    orders?: { w: number; t?: number }[];
  } = {},
) =>
  ({
    w,
    m: 20,
    t: texts,
    al: audio,
    o: orders ?? texts.map((_, texti) => ({ w: texti + 1, t: texti })),
    rp,
  }) as unknown as IExportableCom;

describe('takeCmComTextReplacementSearchs', () => {
  it('skips coms already matched by the raw pass', () => {
    const com = makeCom(1, { rp: [['/кот/g', 'пёс', 'o=1&s=1']] });

    expect(takeCmComTextReplacementSearchs([com], 'пёс', false, [rawSearch(1, 0)])).toEqual([]);
  });

  it('ignores coms without replacement rules', () => {
    expect(takeCmComTextReplacementSearchs([makeCom(1)], 'кот', false, [])).toEqual([]);
  });

  it('returns no replacement results in number-search mode', () => {
    const com = makeCom(2, { rp: [['/кот/g', 'пёс', 'o=1&s=1']] });

    expect(takeCmComTextReplacementSearchs([com], 'пёс', true, [])).toEqual([]);
  });

  it('adds the two-phase penalty derived from the maximum raw rate to the match rate', () => {
    const com = makeCom(3, { rp: [['/кот/g', 'пёс', 'o=1&s=1']] });
    const [search] = takeCmComTextReplacementSearchs([com], 'пёс', false, [rawSearch(99, 500)]);

    expect(search.rate).toBe(511);
    expect(search.item.w).toBe(3);
  });

  it('prefers the simple-text stage over track stages', () => {
    const com = makeCom(4, {
      audio: [tail('aaa')],
      rp: [
        ['/кот/g', 'пёс', 'o=1&s=1'],
        ['/кот/g', 'пёс', 'o=1&s=2&t=aaa'],
      ],
    });
    const searchs = takeCmComTextReplacementSearchs([com], 'пёс', false, []);

    expect(searchs).toHaveLength(1);
    expect(searchs[0].rate).toBe(21);
  });

  it('falls through to a matching track stage with its stage penalty', () => {
    const com = makeCom(5, {
      audio: [tail('aaa'), tail('bbb')],
      rp: [['/кот/g', 'волк', 'o=1&s=2&t=bbb']],
    });
    const searchs = takeCmComTextReplacementSearchs([com], 'волк', false, []);

    expect(searchs).toHaveLength(1);
    expect(searchs[0].rate).toBe(43);
  });

  it('ranks a later stage after an earlier stage even when its inner rate is better', () => {
    const earlyCom = makeCom(7, { texts: ['котпёс'], rp: [['/zzz/g', 'yyy', 'o=1&s=1']] });
    const lateCom = makeCom(8, {
      audio: [tail('aaa')],
      rp: [['/кот/g', 'пёс', 'o=1&s=2&t=aaa']],
    });
    const searchs = takeCmComTextReplacementSearchs([earlyCom, lateCom], 'пёс', false, [rawSearch(99, 10_000)]);

    expect(searchs).toEqual([
      { rate: 16_004, item: { w: 7, t: ['котпёс'] } },
      { rate: 20_012, item: { w: 8, t: ['пёс'] } },
    ]);
  });

  it('does not repeat a com that matched an earlier stage', () => {
    const com = makeCom(9, {
      audio: [tail('aaa')],
      rp: [
        ['/кот/g', 'пёс', 'o=1&s=1'],
        ['/кот/g', 'пёс', 'o=1&s=2&t=aaa'],
      ],
    });
    const searchs = takeCmComTextReplacementSearchs([com], 'пёс', false, []);

    expect(searchs).toHaveLength(1);
    expect(searchs[0].rate).toBe(21);
  });

  it('keeps stage order above inner rate when there are no raw results', () => {
    const deepCom = makeCom(18, { texts: ['котпёс'], rp: [['/zzz/g', 'yyy', 'o=1&s=1']] });
    const startsWithCom = makeCom(19, {
      audio: [tail('aaa')],
      rp: [['/кот/g', 'пёс', 'o=1&s=2&t=aaa']],
    });
    const [deepSearch, startsWithSearch] = takeCmComTextReplacementSearchs([deepCom, startsWithCom], 'пёс', false, []);

    expect(deepSearch.rate).toBeLessThan(startsWithSearch.rate);

    const rawRate = 0;
    const [deepWithRaw, startsWithWithRaw] = takeCmComTextReplacementSearchs([deepCom, startsWithCom], 'пёс', false, [
      rawSearch(20, rawRate),
    ]);

    expect(deepWithRaw.rate).toBeGreaterThan(rawRate);
    expect(startsWithWithRaw.rate).toBeGreaterThan(rawRate);
  });

  it('returns nothing when no replacement stage matches', () => {
    const com = makeCom(6, { rp: [['/кот/g', 'пёс', 'o=1&s=1']] });

    expect(takeCmComTextReplacementSearchs([com], 'волк', false, [])).toEqual([]);
  });

  it('finds a com by a replacement that applies only to a later block of a text pool', () => {
    const com = makeCom(23, {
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

    const laterBlockSearchs = takeCmComTextReplacementSearchs([com], 'спасён прошлое', false, []);
    const firstBlockSearchs = takeCmComTextReplacementSearchs([com], 'прощён прошлое', false, []);

    expect(laterBlockSearchs).toHaveLength(1);
    expect(laterBlockSearchs[0].item.w).toBe(23);
    expect(firstBlockSearchs).toHaveLength(1);
    expect(firstBlockSearchs[0].item.w).toBe(23);
  });
});
