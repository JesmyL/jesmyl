import { defaultQueryClient } from '#basis/config/queryClient';
import { QueryKey } from '#basis/model/QueryKey.model';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComOrderWid, CmComTextReplacementRule } from 'shared/api';
import { displayableTextBlockCharsStr, textBlockAvailSymbolsStr } from 'shared/utils/cm/com/const';
import { beforeEach, describe, expect, it } from 'vitest';
import { checkCmEditorComTabRpRuleCanBeEnabled } from './enableRule';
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
const canEnable = (rules: CmComTextReplacementRule[], audio: string[] = []) =>
  checkCmEditorComTabRpRuleCanBeEnabled(makeCcom([ord(1, 'abc')], audio), rules, 0);

describe('rp rule enable check', () => {
  it('blocks enabling a disabled rule that still has errors', () => {
    expect(canEnable([['/a/g', 'б', 'D&s=1']])).toBe(false);
    expect(canEnable([['/a/g', 'б', 'D&o=1&s=1&t=bbb']])).toBe(false);
    expect(canEnable([['/z/g', 'я', 'D&o=1&s=1']])).toBe(false);
    expect(canEnable([['/a/g', 'Бог&', 'D&o=1&s=1']])).toBe(false);
  });

  it('allows enabling a valid disabled rule', () => {
    expect(canEnable([['/a/g', 'б', 'D&o=1&s=1']])).toBe(true);
    expect(canEnable([['/a/g', 'б', 'D&o=1&s=1&t=aaa']], ['aaa'])).toBe(true);
    expect(canEnable([['/a/g', 'Бог&', 'D&S&o=1&s=1']])).toBe(true);
  });

  it('counts hidden bound blocks when enabling a rule', () => {
    const hidden = (text: string) =>
      checkCmEditorComTabRpRuleCanBeEnabled(makeCcom([ord(1, text, false)]), [['/a/g', 'б', 'D&o=1&s=1']], 0);
    expect(hidden('abc')).toBe(true);
    expect(hidden('xyz')).toBe(false);
  });
});
