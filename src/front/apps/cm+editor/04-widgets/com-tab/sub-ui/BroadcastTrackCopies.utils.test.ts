import { describe, expect, it } from 'vitest';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { takeCmEditorComTabBroadcastEndLinesBySlide } from './BroadcastTrackCopiesEndLine.utils';
import { makeCmEditorComTabBroadcastFallbackTrackTexts } from './BroadcastTrackCopiesFallback.utils';
import { makeCmEditorComTabBroadcastTrackTextsByMainSlide } from './BroadcastTrackCopiesTexts.utils';

const slide = (id: string, lines: string[], fromLinei: number, toLinei: number, repeati = 0, ordw = 1) =>
  ({
    id,
    _id: id,
    ids: new Set([id]),
    lines,
    text: lines.join('\n'),
    fromLinei,
    toLinei,
    repeati,
    ord: { wid: ordw },
  }) as never;

const expandLine = (totalLinei: number, repeati = 0, linei = totalLinei, ordw = 1) =>
  ({
    totalLinei,
    linei,
    repeati,
    ord: { wid: ordw },
  }) as never;

describe('takeCmEditorComTabBroadcastEndLinesBySlide', () => {
  it('attaches chunks to the line they end at', () => {
    const expandLines = [expandLine(0), expandLine(1), expandLine(2)];
    const first = slide('first', ['line0'], 0, 1);
    const spanning = slide('spanning', ['line1', 'line2'], 1, 3);
    const second = slide('second', ['line2b'], 2, 3);

    const endLines = takeCmEditorComTabBroadcastEndLinesBySlide(expandLines, [first, spanning, second]);

    expect(endLines.get(first)?.totalLinei).toBe(0);
    expect(endLines.get(spanning)?.totalLinei).toBe(2);
    expect(endLines.get(second)?.totalLinei).toBe(2);
  });

  it('maps a later slash-repeat occurrence to its own line', () => {
    const expandLines = [expandLine(0, 0), expandLine(0, 1)];
    const first = slide('first', ['раз два'], 0, 1, 0);
    const second = slide('second', ['раз два'], 0, 1, 1);

    const endLines = takeCmEditorComTabBroadcastEndLinesBySlide(expandLines, [first, second]);

    expect(endLines.get(first)?.repeati).toBe(0);
    expect(endLines.get(second)?.repeati).toBe(1);
  });
});

describe('makeCmEditorComTabBroadcastFallbackTrackTexts', () => {
  it('matches by common normalized words and skips unrelated chunks', () => {
    const mainA = slide('mainA', ['я спасён прошлое'], 0, 1);
    const mainB = slide('mainB', ['забыто'], 5, 6);
    const trackA = slide('trackA', ['я влюблён прошлое'], 1, 2);
    const trackB = slide('trackB', ['забыто'], 4, 5);
    const trackC = slide('trackC', ['совсем другое'], 10, 11);

    const texts = makeCmEditorComTabBroadcastFallbackTrackTexts([mainA, mainB], [trackA, trackB, trackC], new Set());

    expect(texts.get(mainA)).toBe('я влюблён прошлое');
    expect(texts.get(mainB)).toBe('забыто');
    expect([...texts.values()]).not.toContain('совсем другое');
  });

  it('does not assign to main slides that were matched by id', () => {
    const mainA = slide('mainA', ['я спасён прошлое'], 0, 1);
    const mainB = slide('mainB', ['забыто'], 5, 6);
    const trackA = slide('trackA', ['я влюблён прошлое'], 1, 2);

    const texts = makeCmEditorComTabBroadcastFallbackTrackTexts(
      [mainA, mainB],
      [trackA],
      new Set<CmBroadcastMonolineSlide>([mainB]),
    );

    expect(texts.get(mainA)).toBe('я влюблён прошлое');
    expect(texts.has(mainB)).toBe(false);
  });
});

describe('makeCmEditorComTabBroadcastTrackTextsByMainSlide', () => {
  it('rejects id pairs with unrelated chunk texts and keeps the track for fallback', () => {
    const main = slide('same', ['раз два'], 0, 1);
    const sameIdTrack = slide('same', ['три четыре'], 0, 1);
    const fallbackTrack = slide('other', ['раз два'], 0, 1);

    const texts = makeCmEditorComTabBroadcastTrackTextsByMainSlide([main], [sameIdTrack, fallbackTrack]);

    expect(texts.get(main)).toBe('раз два');
  });
});
