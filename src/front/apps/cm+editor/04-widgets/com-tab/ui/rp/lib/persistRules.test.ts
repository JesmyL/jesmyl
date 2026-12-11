import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComOrderWid, CmComTextReplacementRule } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { makeCmEditorComTabRpRulesWithDisabledErrors } from './persistRules';
const makeCcom = (orders: { wid: number; isVisible: boolean; text: string }[], audio: string[] = []) =>
  ({ audio, orders }) as unknown as EditableCom;
const ord = (wid: number, text: string) => ({ wid: wid as CmComOrderWid, isVisible: true, text });
const persist = (rules: CmComTextReplacementRule[], audio: string[] = []) =>
  makeCmEditorComTabRpRulesWithDisabledErrors(makeCcom([ord(1, 'abc')], audio), rules);
describe('rp persist auto-disable', () => {
  it('forces the disabled flag into errored rules', () => {
    const rules: CmComTextReplacementRule[] = [
      ['/a/g', 'A', 's'],
      ['/a/g', 'A', 'o=1&s&t=aaa'],
    ];
    expect(persist(rules).map(rule => rule[2])).toEqual(['D&s', 'D&o=1&s&t=aaa']);
  });
  it('keeps valid and already disabled rules unchanged', () => {
    const rules: CmComTextReplacementRule[] = [
      ['/a/g', 'A', 'o=1&s'],
      ['/a/g', 'A', 'D&s'],
    ];
    expect(persist(rules)).toEqual(rules);
  });
  it('keeps tails valid regardless of the simple flag', () => {
    const rules: CmComTextReplacementRule[] = [['/a/g', 'A', 'o=1&s&t=aaa']];
    expect(persist(rules, ['aaa'])).toEqual(rules);
  });
  it('forces mixed tails when an unknown tail is present next to a valid one', () => {
    expect(persist([['/a/g', 'A', 'o=1&s&t=aaa;bbb']], ['aaa'])[0][2]).toBe('D&o=1&s&t=aaa;bbb');
  });
  it('forces unknown tails, empty orders and bindings without changes', () => {
    expect(persist([['/a/g', 'A', 'o=1&s=3&t=bbb']], ['aaa'])[0][2]).toBe('D&o=1&s&t=bbb');
    expect(persist([['/a/g', 'A', 's=1']])[0][2]).toBe('D&s');
    expect(persist([['/z/g', 'Z', 'o=1&s=1']])[0][2]).toBe('D&o=1&s');
  });
  it('forces lineless rules through the no-changes path', () => {
    expect(persist([['/a/g', 'A', 'o=1']])[0][2]).toBe('D&o=1');
    expect(persist([['/a/g', 'A', 'o=1&s=3']])).toEqual([['/a/g', 'A', 'o=1&s=3']]);
  });
  it('does not force a track rule that changes at least one of its lines', () => {
    const rules: CmComTextReplacementRule[] = [
      ['/foo/g', 'foobar', 'o=1&s=2&t=aaa'],
      ['/foobar/g', 'я', 'o=1&s=2&t=aaa;bbb'],
    ];
    expect(makeCmEditorComTabRpRulesWithDisabledErrors(makeCcom([ord(1, 'foo')], ['aaa', 'bbb']), rules)).toEqual(
      rules,
    );
  });
  it('does not force an invalid regexp', () => {
    const rules: CmComTextReplacementRule[] = [['/[/g', 'A', 'o=1&s=1']];
    expect(persist(rules)).toEqual(rules);
  });
});
