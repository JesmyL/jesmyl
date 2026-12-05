import { CmAudioTail, CmComTextReplacementRule, IExportableCom, Langi } from 'shared/api';
import { Bool } from 'shared/enums';
import { describe, expect, it } from 'vitest';
import { hasTextReplacementErrors } from './hasTextReplacementErrors';
const makeCom = (rp: CmComTextReplacementRule[], audio: CmAudioTail[] = [], text: string | string[] = 'абв') =>
  ({
    l: Langi.Ru,
    al: audio,
    t: [text].flat(),
    c: [],
    o: [text].flat().map((_, i) => ({ w: i + 1, t: i, v: Bool.True })),
    rp,
  }) as unknown as IExportableCom;
const known = (tails: string[]) => new Set(tails as CmAudioTail[]);
describe('smart search text replacement errors', () => {
  it('includes rules without selected order blocks', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 's=1']]), known([]))).toBe(true);
  });
  it('includes stale track tails outside the track scope', () => {
    expect(
      hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=1&t=aaa']], ['aaa' as CmAudioTail]), known(['aaa'])),
    ).toBe(true);
  });
  it('includes unknown tails, unchanged bindings and text errors', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=1&t=bbb']]), known([]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/г/g', 'д', 'o=1&s=1']]), known([]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1;2&s=1']], [], ['абв', 'где']), known([]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/а/g', '~', 'o=1&s=1']]), known([]))).toBe(true);
  });
  it('does not match a clean disabled rule', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'D&o=1&s=1']]), known([]))).toBe(false);
  });
  it('matches a disabled rule that introduces text errors', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', '~', 'D&o=1&s=1']]), known([]))).toBe(true);
  });
  it('matches track-only rules without tails but not combined-scope ones', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1']]), known([]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=3']]), known([]))).toBe(false);
  });
  it('matches disabled track-only rules without tails', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'D&o=1']]), known([]))).toBe(true);
  });
  it('does not match clean rules', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=1']]), known([]))).toBe(false);
  });
  it('matches combined-scope rules only by visible-context changes', () => {
    expect(hasTextReplacementErrors(makeCom([['/а\\nб/g', 'аб', 'o=1&s=3']], [], 'а\nб'), known([]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=3']], [], 'абв'), known([]))).toBe(false);
  });
});
