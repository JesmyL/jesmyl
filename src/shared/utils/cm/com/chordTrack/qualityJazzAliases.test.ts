import { describe, expect, it } from 'vitest';
import { chordNameToTracks, parseChordName } from './index';
import { ChordInstrument } from '../chordTrack.model';

const readCases = (raw: string) =>
  raw
    .trim()
    .split('\n')
    .flatMap(line => line.split('|'))
    .map(part => {
      const [key, values] = part.trim().split('=');
      return [key, values.split(',').map(Number)] as [string, number[]];
    });

const cases = readCases(`
  M7=4,7,11 | Maj7=4,7,11 | ma7=4,7,11 | Δ=4,7,11
  Δ7=4,7,11 | M9=4,7,11,14 | Δ9=4,7,11,14 | ^9=4,7,11,14
  Maj9=4,7,11,14 | M13=4,7,11,14,21 | Δ13=4,7,11,14,21 | ^13=4,7,11,14,21
  Maj13=4,7,11,14,21 | Madd9=4,7,14 | mi=3,7 | mi7=3,7,10
  °=3,6 | o=3,6 | °7=3,6,9 | o7=3,6,9
  ø=3,6,10 | ø7=3,6,10 | h=3,6,10 | h7=3,6,10
  ø9=3,6,10,14 | h9=3,6,10,14 | +5=4,8 | +7=4,8,10
  7+=4,8,10 | aug7=4,8,10 | mMaj7=3,7,11 | mM7=3,7,11
  mΔ=3,7,11 | mΔ7=3,7,11 | m/ma7=3,7,11 | m/maj7=3,7,11
  minMaj7=3,7,11 | mMaj9=3,7,11,14 | mM9=3,7,11,14 | mΔ9=3,7,11,14
  9+4=4,7,10,14,18 | 9#4=4,7,10,14,18 | 13+4=4,7,10,14,18,21 | 13#4=4,7,10,14,18,21
  7#4=4,7,10,18
`);

describe('jazz chord alias keys', () => {
  it.each(cases)('%s parses to exact intervals', (key, intervals) => {
    expect(parseChordName('A' + key).intervals).toEqual(intervals);
  });

  it('generates guitar variants for every key', () => {
    for (const [key] of cases)
      expect(chordNameToTracks('A' + key, ChordInstrument.Guitar).length, key).toBeGreaterThanOrEqual(1);
  });
});
