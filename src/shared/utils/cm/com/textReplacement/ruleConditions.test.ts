import { CmAudioTail } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { parseCmComTextReplacementOptions } from './parseOptions';
import { hasCmComTextReplacementRuleDForcing, hasCmComTextReplacementRuleNoLines } from './ruleConditions';

const options = (raw: string) => parseCmComTextReplacementOptions(raw);
const known = (...tails: CmAudioTail[]) => new Set<CmAudioTail>(tails);
const aaa = 'aaa' as CmAudioTail;

describe('hasCmComTextReplacementRuleNoLines', () => {
  it('detects rules without any line', () => {
    expect(hasCmComTextReplacementRuleNoLines(options('o=1'))).toBe(true);
    expect(hasCmComTextReplacementRuleNoLines(options('o=1&s'))).toBe(false);
    expect(hasCmComTextReplacementRuleNoLines(options('o=1&s&t=aaa'))).toBe(false);
    expect(hasCmComTextReplacementRuleNoLines(options('o=1&t=aaa'))).toBe(false);
  });
});

describe('hasCmComTextReplacementRuleDForcing', () => {
  it('forces empty order blocks', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('s'), known(aaa), false, false)).toBe(true);
  });

  it('forces unknown tails', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s&t=bbb'), known(aaa), false, false)).toBe(true);
  });

  it('forces no-change bindings', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s'), known(), true, false)).toBe(true);
  });

  it('forces lineless rules through the no-changes path', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1'), known(), true, false)).toBe(true);
    expect(hasCmComTextReplacementRuleDForcing(options('o=1'), known(), false, false)).toBe(false);
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s'), known(), false, false)).toBe(false);
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&t=aaa'), known(aaa), false, false)).toBe(false);
  });

  it('forces rules with invalid replacement symbols regardless of the simple flag', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s'), known(), false, true)).toBe(true);
    expect(hasCmComTextReplacementRuleDForcing(options('S&o=1&s'), known(), false, false)).toBe(false);
  });

  it('does not force a clean, changing rule', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s'), known(), false, false)).toBe(false);
  });

  it('forces rules with named groups errors', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s&ng=a'), known(), false, false, true)).toBe(true);
  });

  it('forces rules with unused named groups', () => {
    expect(hasCmComTextReplacementRuleDForcing(options('o=1&s&ng=a'), known(), false, false, false, true)).toBe(true);
  });
});
