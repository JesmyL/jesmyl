import { describe, expect, it } from 'vitest';
import type { ChordTrack } from 'shared/api';
import { takeCmChordCardTrackWindow } from './takeChordTrackWindow.utils';

const windowOf = (track: ChordTrack) => {
  const { startCol, endCol } = takeCmChordCardTrackWindow(track);
  return [startCol, endCol];
};

describe('takeChordTrackWindow', () => {
  it('centers a single fret at fret 3 (C ukulele)', () => {
    expect(windowOf([0, 0, 0, 3])).toEqual([2, 4]);
  });

  it('keeps a single fret at fret 2 unchanged (Am ukulele)', () => {
    expect(windowOf([0, 0, 4])).toEqual([1, 3]);
  });

  it('extends a multi-column window to three frets on the right (G ukulele)', () => {
    expect(windowOf([0, 3, 24])).toEqual([1, 3]);
  });

  it('drops leading empty columns and keeps the middle empty column (photo case)', () => {
    expect(windowOf([0, 0, 0, 3, 0, 5])).toEqual([3, 5]);
  });

  it('lets the nut take the left place for a single fret 1 (C7)', () => {
    expect(windowOf([0, 1, 0, 0])).toEqual([1, 2]);
  });

  it('falls back to three columns for an empty placeholder track', () => {
    expect(windowOf([0])).toEqual([1, 3]);
  });

  it('falls back to three columns for a mutes-only track', () => {
    expect(windowOf([0.1])).toEqual([1, 3]);
  });

  it('treats a single used column 1 with mutes as fret 1', () => {
    expect(windowOf([0.1, 2])).toEqual([1, 2]);
  });

  it('starts at a spacer column 0 for a rebased single column', () => {
    expect(windowOf([2, 1234])).toEqual([0, 2]);
  });

  it('keeps a rebased multi-column window unchanged', () => {
    expect(windowOf([1, 34, 2, 1])).toEqual([1, 3]);
  });

  it('ignores fractional traces as unused', () => {
    expect(windowOf([0, 0.5, 3])).toEqual([1, 3]);
    expect(windowOf([0, 0.5, 0, 3])).toEqual([2, 4]);
  });

  it('clamps a single barre column 1 to frets 1-2', () => {
    expect(windowOf([0, -12])).toEqual([1, 2]);
  });

  it('centers a single barre column 2 at fret 2', () => {
    expect(windowOf([0, 0, -13])).toEqual([1, 3]);
  });

  it('extends a barre and dot multi-column window to three frets', () => {
    expect(windowOf([0, -12, 3])).toEqual([1, 3]);
  });
});
