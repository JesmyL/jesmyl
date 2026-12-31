import { defaultQueryClient } from '#basis/config/queryClient';
import { QueryKey } from '#basis/model/QueryKey.model';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComOrderWid, CmComTextReplacementRule } from 'shared/api';
import { displayableTextBlockCharsStr, textBlockAvailSymbolsStr } from 'shared/utils/cm/com/const';
import { beforeEach, describe, expect, it } from 'vitest';
import { checkCmEditorComTabRpRuleHasErrors } from './checkRuleErrors';
beforeEach(() =>
  defaultQueryClient.setQueryData([QueryKey.CmEditorRpValidationConfig], {
    placeholdersPattern: "\\$\\d+|\\$[&$`']|\\$<[^>]*>|\\\\k<[^>]*>",
    allowedSymbolsPattern: `${displayableTextBlockCharsStr}${textBlockAvailSymbolsStr}`,
    replaceToHelpText: '',
    regExpHelpText: '',
  }),
);
type TestOrd = { wid: CmComOrderWid; isVisible: boolean; text: string };
const makeCcom = (orders: TestOrd[], audio: string[] = []) => ({ audio, orders }) as unknown as EditableCom;
const ord = (wid: number, text: string, isVisible = true): TestOrd => ({ wid: wid as CmComOrderWid, isVisible, text });
const check = (orders: TestOrd[], rule: CmComTextReplacementRule, audio?: string[]) =>
  checkCmEditorComTabRpRuleHasErrors(makeCcom(orders, audio), [rule], 0);
describe('rp rule error check', () => {
  it('marks order-less, unknown-tail and lineless rules as erroneous', () => {
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 's'])).toBe(true);
    expect(check([ord(1, 'xyz')], ['/a/g', 'б', 's'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 't=aaa&s'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'o=1&s&t=aaa'], ['aaa'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'o=1&s=3&t=aaa'], ['aaa'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'o=1&t=aaa'], ['aaa'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 't=aaa&o=1&s'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'o=1'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'o=1&s'])).toBe(false);
  });
  it('checks bound blocks, derived blocks and empty sources', () => {
    expect(check([ord(1, 'abc'), ord(2, 'xyz')], ['/a/g', 'б', 'o=1;2&s'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'o=1&s'])).toBe(false);
    expect(check([ord(1, 'xyz')], ['/a/g', 'б', 'o=1&s'])).toBe(true);
    expect(check([ord(1.5, 'xyz')], ['/a/g', 'б', 'o=1.5&s'])).toBe(true);
    expect(check([ord(1.5, 'abc')], ['/a/g', 'б', 'o=1.5&s'])).toBe(false);
    expect(check([ord(1, 'abc', false), ord(2, '')], ['/a/g', 'б', 'o=1;2&s'])).toBe(false);
    expect(check([ord(1, 'abc', false)], ['/a/g', 'б', 'o=1&s'])).toBe(false);
    expect(check([ord(1, 'xyz', false)], ['/a/g', 'б', 'o=1&s'])).toBe(true);
    expect(check([ord(1, '')], ['/a/g', 'б', 'o=1&s'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/[/g', 'б', 'o=1&s'])).toBe(true);
  });
  it('uses the visible simple context and reds only visible changes', () => {
    const combined: CmComTextReplacementRule[] = [
      ['/b/g', 'с', 'o=1'],
      ['/ac/g', 'Х', 'o=1&s'],
    ];
    const prior: CmComTextReplacementRule[] = [
      ['/b/g', 'Х', 'o=1&s'],
      ['/b/g', 'У', 'o=1&s'],
    ];
    expect(checkCmEditorComTabRpRuleHasErrors(makeCcom([ord(1, 'ab')]), combined, 1)).toBe(true);
    expect(checkCmEditorComTabRpRuleHasErrors(makeCcom([ord(1, 'ab')]), prior, 1)).toBe(true);
    expect(check([ord(1, 'a\nb')], ['/a\\nb/g', 'Х', 'o=1&s'])).toBe(true);
    expect(check([ord(1, 'ab')], ['/a/g', 'Х', 'o=1&s'])).toBe(false);
  });
  it('reports disabled rules with any error but not clean ones', () => {
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'D&s'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/z/g', 'я', 'D&o=1&s'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'D&o=1&s'])).toBe(false);
  });
  it('does not pollute a rule by another tail line', () => {
    const rules: CmComTextReplacementRule[] = [
      ['/foo/g', 'раз', 'o=1&t=aaa'],
      ['/foo/g', 'два', 'o=1&t=bbb'],
    ];
    expect(checkCmEditorComTabRpRuleHasErrors(makeCcom([ord(1, 'foo')], ['aaa', 'bbb']), rules, 1)).toBe(false);
  });
  it('flags a rule dead on one of its own lines', () => {
    const rules: CmComTextReplacementRule[] = [
      ['/фу/g', 'фубар', 'o=1&t=aaa'],
      ['/фубар/g', 'Х', 'o=1&t=aaa;bbb'],
    ];
    expect(checkCmEditorComTabRpRuleHasErrors(makeCcom([ord(1, 'фу')], ['aaa', 'bbb']), rules, 1)).toBe(true);
  });
  it('keeps tails of old simple-only rules as valid track lines', () => {
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'o=1&s=1&t=aaa'], ['aaa'])).toBe(false);
  });
  it('flags invalid replace symbols unless the allow-symbols flag is set', () => {
    expect(check([ord(1, 'abc')], ['/a/g', 'Бог&', 'o=1&s'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'Бог&', 'S&o=1&s'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$1$1', 'o=1&s'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$2', 'o=1&s'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$2', 'S&o=1&s'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$$$&', 'o=1&s'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/(a)/g', "$&$`$'", 'o=1&s'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$$', 'o=1&s'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$$', 'S&o=1&s'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$0', 'o=1&s'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$<x>-$1', 'o=1&s&ng=x'])).toBe(false);
  });
  it('flags malformed or inconsistent named groups', () => {
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'o=1&s&ng=bad:1'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/a/g', 'б', 'o=1&s&ng=a;a'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/(a)/g', 'б', 'o=1&s&ng=;a'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/(a)/g', 'б', 'o=1&s&ng=a b'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$<a>!', 'o=1&s&ng=a;;'])).toBe(false);
  });
  it('flags unused named groups as a blocking error', () => {
    expect(check([ord(1, 'abc')], ['/(a)/g', 'б', 'o=1&s&ng=x'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/(a)/g', 'б', 'D&o=1&s&ng=x'])).toBe(true);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$<x>!', 'o=1&s&ng=x'])).toBe(false);
    expect(check([ord(1, 'abc')], ['/(a)/g', '$1!', 'o=1&s&ng=x'])).toBe(false);
  });
});
