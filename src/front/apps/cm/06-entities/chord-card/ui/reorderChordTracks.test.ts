import { describe, expect, it } from 'vitest';
import type { ChordTrack } from 'shared/api';
import { ChordInstrument } from 'shared/utils/cm/com/chordTrack.model';
import { takeCmChordCardTracks } from './takeCmChordCardTracks.utils';

const tracks: ChordTrack[] = [[0], [1], [2]];

describe('takeCmChordCardTracks', () => {
  it('centers a group 0 default at index 1 and keeps the other order', () => {
    expect(takeCmChordCardTracks(tracks, 'A')).toEqual([[1], [0], [2]]);
  });

  it('centers a group 2 default at index 1 and keeps the other order', () => {
    expect(takeCmChordCardTracks(tracks, 'E')).toEqual([[0], [2], [1]]);
  });

  it('leaves an absent chord unordered', () => {
    expect(takeCmChordCardTracks(tracks, 'G')).toEqual(tracks);
  });

  it('never reorders ukulele tracks', () => {
    expect(takeCmChordCardTracks(tracks, 'A', ChordInstrument.Ukulele)).toEqual(tracks);
  });
});
