import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComOrderWid, CmComTextReplacementRule } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { checkCmEditorComTabRpRuleCanBeEnabled } from './enableRule';

const makeCcom = (orders: { wid: number; isVisible: boolean; text: string }[], audio: string[] = []) =>
  ({ audio, orders }) as unknown as EditableCom;

const ord = (wid: number, text: string) => ({ wid: wid as CmComOrderWid, isVisible: true, text });
const canEnable = (rules: CmComTextReplacementRule[], audio: string[] = []) =>
  checkCmEditorComTabRpRuleCanBeEnabled(makeCcom([ord(1, 'abc')], audio), rules, 0);

describe('rp rule enable check', () => {
  it('blocks enabling a disabled rule that still has errors', () => {
    expect(canEnable([['/a/g', 'A', 'D&s=1']])).toBe(false);
    expect(canEnable([['/a/g', 'A', 'D&o=1&s=1&t=aaa']], ['aaa'])).toBe(false);
    expect(canEnable([['/a/g', 'A', 'D&o=1&s=1&t=bbb']])).toBe(false);
    expect(canEnable([['/z/g', 'Z', 'D&o=1&s=1']])).toBe(false);
  });

  it('allows enabling a valid disabled rule', () => {
    expect(canEnable([['/a/g', 'A', 'D&o=1&s=1']])).toBe(true);
  });
});
