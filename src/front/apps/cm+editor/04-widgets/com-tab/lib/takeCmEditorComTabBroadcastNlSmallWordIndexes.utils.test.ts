import { describe, expect, it } from 'vitest';
import { CmComNewlinerWordi } from 'shared/api';
import { takeCmEditorComTabBroadcastNlSmallWordIndexes } from './takeCmEditorComTabBroadcastNlSmallWordIndexes.utils';

const wordis = (...values: number[]) => new Set(values as CmComNewlinerWordi[]);
const words = (...values: string[]) => new Set(values);

describe('takeCmEditorComTabBroadcastNlSmallWordIndexes', () => {
  it('includes a small word before a positive break marker', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(['мы', 'с', 'тобой'], wordis(3), words('с'));

    expect([...indexes]).toEqual([1]);
  });

  it('includes a small word before a negative break marker', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(['мы', 'с', 'тобой'], wordis(-3), words('с'));

    expect([...indexes]).toEqual([1]);
  });

  it('does not include a small word at the natural end of a line', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(['я', 'не'], wordis(), words('не'));

    expect(indexes.size).toBe(0);
  });

  it('does not include a small word at the natural end of a multi-word line', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(
      ['мы', 'с', 'тобой', 'не'],
      wordis(),
      words('с', 'не'),
    );

    expect(indexes.size).toBe(0);
  });

  it('does not include index 0 of a single-word line and never highlights the pseudo word', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(['не', '#'], wordis(), words('не', ''));

    expect(indexes.size).toBe(0);
    expect(indexes.has(0)).toBe(false);
    expect(indexes.has(1)).toBe(false);
  });

  it('does not include a small word that forms a one-word piece before a break', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(['не', 'домой'], wordis(2), words('не'));

    expect(indexes.size).toBe(0);
  });

  it('includes a small word when its piece has more than one word', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(
      ['и', 'если', 'б', 'дом'],
      wordis(4),
      words('б'),
    );

    expect([...indexes]).toEqual([2]);
  });

  it('does not include a small word when a stray space leaves it as the only non-empty word of its piece', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(['', 'не'], wordis(3), words('не'));

    expect(indexes.size).toBe(0);
  });

  it('includes a small word when its piece has at least two non-empty words despite a stray space', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(
      ['', 'и', 'если', 'б', 'дом'],
      wordis(5),
      words('б'),
    );

    expect([...indexes]).toEqual([3]);
  });

  it('returns nothing for a clean line whose small word is mid-segment', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(
      ['мы', 'с', 'тобой', 'идём', 'домой'],
      wordis(),
      words('с'),
    );

    expect(indexes.size).toBe(0);
  });

  it('does not include the natural-end word for an out-of-range break marker', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(['мы', 'с', 'но'], wordis(4), words('с', 'но'));

    expect(indexes.size).toBe(0);
  });

  it('does not include a word for a non-monotonic marker set with empty pieces', () => {
    const indexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(['мы', 'не', 'поём'], wordis(5, 3), words('не'));

    expect(indexes.size).toBe(0);
  });
});
