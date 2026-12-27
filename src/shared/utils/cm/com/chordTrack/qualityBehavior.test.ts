import { describe, expect, it } from 'vitest';
import { chordNameToTracks, parseChordName } from './index';
import { ChordInstrument } from '../chordTrack.model';

describe('new chord quality behavior', () => {
  it('renders Amadd2 fingerings', () => {
    expect(chordNameToTracks('Amadd2').length).toBeGreaterThanOrEqual(1);
    expect(chordNameToTracks('Amadd2', ChordInstrument.Ukulele).length).toBeGreaterThanOrEqual(1);
  });

  it('generates guitar variants for realistic jazz names', () => {
    for (const name of ['DΔ7', 'Hø7', 'E°7', 'AmMaj7', 'C7alt'])
      expect(chordNameToTracks(name).length, name).toBeGreaterThanOrEqual(1);
  });

  it('generates ukulele variants for the must-have families', () => {
    for (const key of ['madd2', 'add6', '6/9', 'm6/9', 'sus4/6'])
      expect(chordNameToTracks('A' + key, ChordInstrument.Ukulele).length, key).toBeGreaterThanOrEqual(1);
    expect(chordNameToTracks('A13sus4', ChordInstrument.Ukulele)).toEqual([]);
  });

  it('rejects dash chord names', () => {
    expect(() => parseChordName('D-7')).toThrow();
    expect(() => chordNameToTracks('D-7')).toThrow();
  });

  it('keeps M/m case sensitivity', () => {
    expect(parseChordName('CMaj7').intervals).toEqual([4, 7, 11]);
    expect(parseChordName('Cm7').intervals).toEqual([3, 7, 10]);
    expect(parseChordName('CM7').intervals).toEqual([4, 7, 11]);
    expect(parseChordName('Cm7').intervals).not.toEqual(parseChordName('CM7').intervals);
  });
});
