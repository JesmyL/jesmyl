import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComOrderWid, CmComTextReplacementRule } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { checkCmEditorComTabRpRuleHasErrors } from './checkRuleErrors';
type TestOrd = { wid: CmComOrderWid; isVisible: boolean; text: string };
const makeCcom = (orders: TestOrd[], audio: string[] = []) => ({ audio, orders }) as unknown as EditableCom;
const ord = (wid: number, text: string, isVisible = true): TestOrd => ({ wid: wid as CmComOrderWid, isVisible, text });
const check = (orders: TestOrd[], rule: CmComTextReplacementRule, audio?: string[]) =>
  checkCmEditorComTabRpRuleHasErrors(makeCcom(orders, audio), [rule], 0);
describe('rp rule error check', () => {
  it('marks order-less, unknown-tail and stale-tail rules as erroneous', () => {
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 's=1'])).toBe(true);
    expect(check([ord(1, 'xyz')], ['/a/g', 'A', 's=1'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 't=aaa&s=1'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 'o=1&s=1&t=aaa'], ['aaa'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 'o=1&s=3&t=aaa'], ['aaa'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 'o=1&t=aaa'], ['aaa'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 't=aaa&o=1&s=1'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 'o=1'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 'o=1&s=3'])).toBe(false);
  });
  it('checks bound blocks, derived blocks and empty sources', () => {
    expect(check([ord(1, 'abc'), ord(2, 'xyz')], ['/a/g', 'A', 'o=1;2&s=1'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 'o=1&s=1'])).toBe(false);
    expect(check([ord(1, 'xyz')], ['/a/g', 'A', 'o=1&s=1'])).toBe(true);
    expect(check([ord(1.5, 'xyz')], ['/a/g', 'A', 'o=1.5&s=1'])).toBe(true);
    expect(check([ord(1.5, 'abc')], ['/a/g', 'A', 'o=1.5&s=1'])).toBe(false);
    expect(check([ord(1, 'abc', false), ord(2, '')], ['/a/g', 'A', 'o=1;2&s=1'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/[/g', 'A', 'o=1&s=1'])).toBe(true);
  });
  it('uses combined scopes in the visible context and reds only visible changes', () => {
    const combined: CmComTextReplacementRule[] = [
      ['/b/g', 'c', 'o=1&s=2'],
      ['/ac/g', 'X', 'o=1&s=3'],
    ];
    const prior: CmComTextReplacementRule[] = [
      ['/b/g', 'X', 'o=1&s=1'],
      ['/b/g', 'Y', 'o=1&s=1'],
    ];
    expect(checkCmEditorComTabRpRuleHasErrors(makeCcom([ord(1, 'ab')]), combined, 1)).toBe(true);
    expect(checkCmEditorComTabRpRuleHasErrors(makeCcom([ord(1, 'ab')]), prior, 1)).toBe(true);
    expect(check([ord(1, 'a\nb')], ['/a\\nb/g', 'X', 'o=1&s=3'])).toBe(true);
    expect(check([ord(1, 'ab')], ['/a/g', 'X', 'o=1&s=3'])).toBe(false);
  });
  it('reports disabled rules with any error but not clean ones', () => {
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 'D&s=1'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/z/g', 'Z', 'D&o=1&s=1'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'A', 'D&o=1&s=1'])).toBe(false);
  });
});
