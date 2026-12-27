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
  madd2=3,7,2 | madd4=3,5,7 | madd6=3,7,9 | madd11=3,7,17 | madd13=3,7,21
  add6=4,7,9 | 6/9=4,7,9,14 | m6/9=3,7,9,14 | sus4/6=5,7,9
  6sus4=5,7,9 | 13sus4=5,7,10,14,21 | sus4add9=2,5,7 | sus24=2,5,7
  maj7sus4=5,7,11 | maj9sus4=5,7,11,14 | 7add6=4,7,9,10 | 7no5=4,10
  9no5=4,10,14 | 13no5=4,10,14,21 | mmaj9=3,7,11,14 | maj13=4,7,11,14,21
  7#11=4,7,10,18 | 9#11=4,7,10,14,18 | 13#11=4,7,10,14,18,21 | 7b13=4,10,21
  13b9=4,7,10,13,21 | 7#5#9=4,8,10,18 | 7alt=4,8,10,18 | alt7=4,10,13
  7#5b9=4,8,10,13 | 7#9b13=4,7,10,18,21 | 7b9b13=4,7,10,13,21 | 9b5=4,6,10,14
  m9b5=3,6,10,14 | maj7b5=4,6,11 | maj9#11=4,7,11,14,18 | maj7#11=4,7,11,18
  m7b6=3,7,10,21 | m9b6=3,7,10,14,21 | mb6=3,10
`);

describe('new chord qualities', () => {
  it.each(cases)('%s parses to exact intervals', (key, intervals) => {
    expect(parseChordName('A' + key).intervals).toEqual(intervals);
  });

  it('generates guitar variants for every key', () => {
    for (const [key] of cases)
      expect(chordNameToTracks('A' + key, ChordInstrument.Guitar).length, key).toBeGreaterThanOrEqual(1);
  });

  it('generates guitar variants for Amadd6', () => {
    expect(chordNameToTracks('Amadd6', ChordInstrument.Guitar).length).toBeGreaterThanOrEqual(1);
  });
});
