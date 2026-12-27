import { describe, expect, it } from 'vitest';
import { correctBemoleChordRegsLazy, correctChordRegsLazy, textedChordRegsLazy } from 'shared/utils/cm/com/const';
import { qualityIntervalsAddSus } from './qualityIntervalsAddSus';
import { qualityIntervalsAltered } from './qualityIntervalsAltered';
const projectKeys = [...Object.keys(qualityIntervalsAddSus), ...Object.keys(qualityIntervalsAltered)];
const rejectedKeys = `
  M7 Maj7 ma7 Δ Δ7 M9 Δ9 ^9 Maj9 M13 Δ13 ^13 Maj13 Madd9 mi mi7 ° °7 ø ø7 h h7 ø9 h9 o o7
  +5 +7 aug7 9+4 9#4 13+4 13#4 7#4
  mMaj7 mM7 mΔ mΔ7 m/ma7 m/maj7 minMaj7 mMaj9 mM9 mΔ9
`
  .trim()
  .split(/\s+/);
const acceptedNames = `
  Cmadd6 Cadd6 Cmaj7sus4 Cmaj9sus4 Cm7b6 Cm9b6 Cmb6 A7no5 A9no5 A13no5 C7alt Calt7
  C7sus4 C9sus4 C13sus4 C7sus2 A7+
`
  .trim()
  .split(/\s+/);
const rejectedNames = `
  Calt Cmajsus4 Cminsus2 Cminsus Cmin7sus4 Cmin9sus4 Cmaj7sus2 A7b6 A9b6 A13b6 A7#6
  Cno5 Cmno5 C6no5 Cm7no5 Csus2add4 Csus4add2 Csus24add9 Csus2/6 Csus24/6 Csus4/11
`
  .trim()
  .split(/\s+/);
describe('chord quality regex alignment', () => {
  it.each(projectKeys)('accepts project spelling %s', key => {
    expect(`A${key}`).toMatch(correctChordRegsLazy().regExp);
    expect(`A${key}`).toMatch(correctBemoleChordRegsLazy().regExp);
    expect(`Ab${key}`).toMatch(correctBemoleChordRegsLazy().regExp);
    expect(`A${key}`).toMatch(textedChordRegsLazy().regExp);
  });
  it.each(rejectedKeys)('rejects alias spelling %s', key => {
    expect(`A${key}`).not.toMatch(correctChordRegsLazy().regExp);
    expect(`Ab${key}`).not.toMatch(correctBemoleChordRegsLazy().regExp);
    expect(`A${key}`).not.toMatch(textedChordRegsLazy().regExp);
  });
  it.each(acceptedNames)('accepts tightened spelling %s', name => {
    expect(name).toMatch(correctChordRegsLazy().regExp);
    expect(name).toMatch(correctBemoleChordRegsLazy().regExp);
    expect(name).toMatch(textedChordRegsLazy().regExp);
  });
  it.each(rejectedNames)('rejects tightened spelling %s', name => {
    expect(name).not.toMatch(correctChordRegsLazy().regExp);
    expect(name).not.toMatch(correctBemoleChordRegsLazy().regExp);
    expect(name).not.toMatch(textedChordRegsLazy().regExp);
  });
  it('rejects dash chord names', () => {
    expect('D-7').not.toMatch(correctChordRegsLazy().regExp);
    expect('D-7').not.toMatch(correctBemoleChordRegsLazy().regExp);
    expect('D-7').not.toMatch(textedChordRegsLazy().regExp);
  });
});
