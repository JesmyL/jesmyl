import { CmAudioTail, CmComTextReplacementRule, IExportableCom, Langi } from 'shared/api';
import { Bool } from 'shared/enums';
import { describe, expect, it } from 'vitest';
import { hasTextReplacementErrors } from './hasTextReplacementErrors';
const makeCom = (
  rp: CmComTextReplacementRule[],
  audio: CmAudioTail[] = [],
  text: string | string[] = 'абв',
  isVisible = true,
) =>
  ({
    l: Langi.Ru,
    al: audio,
    t: [text].flat(),
    c: [],
    o: [text].flat().map((_, i) => ({ w: i + 1, t: i, v: isVisible ? Bool.True : Bool.False })),
    rp,
  }) as unknown as IExportableCom;
describe('smart search text replacement errors', () => {
  it('includes rules without selected order blocks', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 's=1']]))).toBe(true);
  });
  it('keeps tails of old simple-only rules valid', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=1&t=aaa']], ['aaa' as CmAudioTail]))).toBe(false);
  });
  it('takes known tails only from the com own audio', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=1&t=aaa']]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=1&t=aaa']], ['aaa' as CmAudioTail]))).toBe(false);
  });
  it('includes unknown tails, unchanged bindings and text errors', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=1&t=bbb']]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/г/g', 'д', 'o=1&s=1']]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1;2&s=1']], [], ['абв', 'где']))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/а/g', '~', 'o=1&s=1']]))).toBe(true);
  });
  it('skips invalid replace symbols when the allow-symbols flag is set', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', '~', 'S&o=1&s=1']]))).toBe(false);
  });
  it('does not match a clean disabled rule', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'D&o=1&s=1']]))).toBe(false);
  });
  it('matches a disabled rule that introduces text errors', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', '~', 'D&o=1&s=1']]))).toBe(true);
  });
  it('matches lineless rules but not simple-flag ones', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1']]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=3']]))).toBe(false);
  });
  it('matches disabled lineless rules', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'D&o=1']]))).toBe(true);
  });
  it('does not match clean rules', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=1']]))).toBe(false);
  });
  it('matches combined-scope rules only by visible-context changes', () => {
    expect(hasTextReplacementErrors(makeCom([['/а\\nб/g', 'аб', 'o=1&s=3']], [], 'а\nб'))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=3']], [], 'абв'))).toBe(false);
  });
  it('includes malformed and inconsistent named groups', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s&ng=bad:1']]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/(а)/g', 'б', 'o=1&s&ng=a;a']]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/(а)/g', 'б', 'o=1&s&ng=;a']]))).toBe(true);
  });
  it('accepts valid positional named groups and named placeholders', () => {
    expect(hasTextReplacementErrors(makeCom([['/(а)/g', '$<a>$<a>', 'o=1&s&ng=a']]))).toBe(false);
    expect(hasTextReplacementErrors(makeCom([['/(а)(б)/g', '$<x>$<y>!', 'o=1&s&ng=x;y']], [], 'аб'))).toBe(false);
  });
  it('includes unused named groups with full D parity', () => {
    expect(hasTextReplacementErrors(makeCom([['/(а)/g', 'б', 'o=1&s&ng=a']]))).toBe(true);
    expect(hasTextReplacementErrors(makeCom([['/(а)/g', 'б', 'D&o=1&s&ng=a']]))).toBe(true);
  });
  it('counts hidden bound blocks like visible ones', () => {
    expect(hasTextReplacementErrors(makeCom([['/а/g', 'б', 'o=1&s=1']], [], 'абв', false))).toBe(false);
    expect(hasTextReplacementErrors(makeCom([['/г/g', 'д', 'o=1&s=1']], [], 'абв', false))).toBe(true);
  });
});
