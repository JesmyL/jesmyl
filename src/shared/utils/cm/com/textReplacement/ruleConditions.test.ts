import { CmAudioTail } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { parseCmComTextReplacementOptions } from './parseOptions';
import { hasCmComTextReplacementRuleDForcing } from './ruleConditions';

const options = (raw: string) => parseCmComTextReplacementOptions(raw);
const known = (...tails: CmAudioTail[]) => new Set<CmAudioTail>(tails);
const aaa = 'aaa' as CmAudioTail;

describe('hasCmComTextReplacementRuleDForcing', () => {
  it('forces empty order blocks', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('s=1'), known(aaa), false)).toBe(true);
  });

  it('forces unknown tails', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s=3&t=bbb'), known(aaa), false)).toBe(true);
  });

  it('forces no-change bindings', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s=3'), known(), true)).toBe(true);
  });

  it('forces stale tails only when no valid tail remains', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s=1&t=bbb'), known(aaa), false)).toBe(true);
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s=1&t=aaa'), known(aaa), false)).toBe(false);
  });

  it('forces track-only rules without tails', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1'), known(), false)).toBe(true);
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s=3'), known(), false)).toBe(false);
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&t=aaa'), known(aaa), false)).toBe(false);
  });

  it('does not force a clean, changing rule', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s=3'), known(), false)).toBe(false);
  });
});
