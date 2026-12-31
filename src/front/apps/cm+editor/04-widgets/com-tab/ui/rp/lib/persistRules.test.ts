import { defaultQueryClient } from '#basis/config/queryClient';
import { QueryKey } from '#basis/model/QueryKey.model';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComOrderWid, CmComTextReplacementRule } from 'shared/api';
import { displayableTextBlockCharsStr, textBlockAvailSymbolsStr } from 'shared/utils/cm/com/const';
import { beforeEach, describe, expect, it } from 'vitest';
import { makeCmEditorComTabRpRulesWithDisabledErrors } from './persistRules';
beforeEach(() =>
  defaultQueryClient.setQueryData([QueryKey.CmEditorRpValidationConfig], {
    placeholdersPattern: "\\$\\d+|\\$[&$`']|\\$<[^>]*>|\\\\k<[^>]*>",
    allowedSymbolsPattern: `${displayableTextBlockCharsStr}${textBlockAvailSymbolsStr}`,
    replaceToHelpText: '',
    regExpHelpText: '',
  }),
);
const makeCcom = (orders: { wid: number; isVisible: boolean; text: string }[], audio: string[] = []) =>
  ({ audio, orders }) as unknown as EditableCom;
const ord = (wid: number, text: string, isVisible = true) => ({ wid: wid as CmComOrderWid, isVisible, text });
const persist = (rules: CmComTextReplacementRule[], audio: string[] = []) =>
  makeCmEditorComTabRpRulesWithDisabledErrors(makeCcom([ord(1, 'abc')], audio), rules);
describe('rp persist auto-disable', () => {
  it('forces the disabled flag into errored rules', () => {
    const rules: CmComTextReplacementRule[] = [
      ['/a/g', 'б', 's'],
      ['/a/g', 'б', 'o=1&s&t=aaa'],
    ];
    expect(persist(rules).map(rule => rule[2])).toEqual(['D&s', 'D&o=1&s&t=aaa']);
  });
  it('keeps valid and already disabled rules unchanged', () => {
    const rules: CmComTextReplacementRule[] = [
      ['/a/g', 'б', 'o=1&s'],
      ['/a/g', 'б', 'D&s'],
    ];
    expect(persist(rules)).toEqual(rules);
  });
  it('keeps tails valid regardless of the simple flag', () => {
    const rules: CmComTextReplacementRule[] = [['/a/g', 'б', 'o=1&s&t=aaa']];
    expect(persist(rules, ['aaa'])).toEqual(rules);
  });
  it('forces mixed tails when an unknown tail is present next to a valid one', () => {
    expect(persist([['/a/g', 'б', 'o=1&s&t=aaa;bbb']], ['aaa'])[0][2]).toBe('D&o=1&s&t=aaa;bbb');
  });
  it('forces unknown tails, empty orders and bindings without changes', () => {
    expect(persist([['/a/g', 'б', 'o=1&s=3&t=bbb']], ['aaa'])[0][2]).toBe('D&o=1&s&t=bbb');
    expect(persist([['/a/g', 'б', 's=1']])[0][2]).toBe('D&s');
    expect(persist([['/z/g', 'я', 'o=1&s=1']])[0][2]).toBe('D&o=1&s');
  });
  it('forces lineless rules through the no-changes path', () => {
    expect(persist([['/a/g', 'б', 'o=1']])[0][2]).toBe('D&o=1');
    expect(persist([['/a/g', 'б', 'o=1&s=3']])).toEqual([['/a/g', 'б', 'o=1&s=3']]);
  });
  it('does not force a track rule that changes at least one of its lines', () => {
    const rules: CmComTextReplacementRule[] = [
      ['/фу/g', 'фубар', 'o=1&s=2&t=aaa'],
      ['/фубар/g', 'я', 'o=1&s=2&t=aaa;bbb'],
    ];
    expect(makeCmEditorComTabRpRulesWithDisabledErrors(makeCcom([ord(1, 'фу')], ['aaa', 'bbb']), rules)).toEqual(rules);
  });
  it('does not force an invalid regexp', () => {
    const rules: CmComTextReplacementRule[] = [['/[/g', 'б', 'o=1&s=1']];
    expect(persist(rules)).toEqual(rules);
  });
  it('forces rules with invalid replace symbols unless the allow-symbols flag is set', () => {
    expect(persist([['/a/g', 'Бог&', 'o=1&s']])[0][2]).toBe('D&o=1&s');
    expect(persist([['/a/g', 'Бог&', 'S&o=1&s']])).toEqual([['/a/g', 'Бог&', 'S&o=1&s']]);
  });
  it('forces rules with malformed named groups', () => {
    expect(persist([['/a/g', 'б', 'o=1&s&ng=a:1']])[0][2]).toBe('D&ng=a:1&o=1&s');
    expect(persist([['/a/g', 'б', 'o=1&s&ng=a;a']])[0][2]).toBe('D&ng=a;a&o=1&s');
    expect(persist([['/a/g', 'б', 'o=1&s&ng=;a']])[0][2]).toBe('D&ng=;a&o=1&s');
  });
  it('forces rules with unused named groups', () => {
    expect(persist([['/(a)(b)/g', '$1!', 'o=1&s&ng=x;y']])[0][2]).toBe('D&ng=x;y&o=1&s');
    expect(persist([['/(a)(b)/g', '$1$2!', 'o=1&s&ng=x;y']])[0][2]).toBe('o=1&s&ng=x;y');
  });
  it('treats hidden bound blocks as change targets', () => {
    const hidden = (text: string) =>
      makeCmEditorComTabRpRulesWithDisabledErrors(makeCcom([ord(1, text, false)]), [['/a/g', 'б', 'o=1&s']]);
    expect(hidden('abc')).toEqual([['/a/g', 'б', 'o=1&s']]);
    expect(hidden('xyz')[0][2]).toBe('D&o=1&s');
  });
});
