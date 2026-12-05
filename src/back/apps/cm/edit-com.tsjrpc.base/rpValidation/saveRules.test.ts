import { CmComTextReplacementRule, IExportableCom, Langi } from 'shared/api';
import { Bool } from 'shared/enums';
import { describe, expect, it } from 'vitest';
import { takeCmComRpSaveRules } from './saveRules';

const makeCom = (audio: string[] = []) =>
  ({
    l: Langi.Ru,
    al: audio,
    t: ['а'],
    c: [],
    o: [{ w: 1, t: 0, v: Bool.True }],
  }) as unknown as IExportableCom;

const save = (rules: CmComTextReplacementRule[], audio: string[] = []) => takeCmComRpSaveRules(makeCom(audio), rules);

describe('rp save rules', () => {
  it('forces the disabled flag for rules that introduce text errors', () => {
    const rules = save([
      ['/а/g', 'о', 'o=1&s=1'],
      ['/о/g', '~', 'o=1&s=1'],
    ]);
    expect(rules[0][2]).toBe('o=1&s=1');
    expect(rules[1][2]).toBe('D&o=1&s=1');
  });
  it('keeps clean rules enabled', () => {
    expect(save([['/а/g', 'о', 'o=1&s=1']])[0][2]).toBe('o=1&s=1');
  });
  it('forces stale tails only when no valid tail remains', () => {
    expect(save([['/а/g', 'о', 'o=1&s=1&t=aaa']], ['aaa'])[0][2]).toBe('o=1&s=1&t=aaa');
    expect(save([['/а/g', 'о', 'o=1&s=1&t=bbb']], ['aaa'])[0][2]).toBe('D&o=1&s=1&t=bbb');
  });
  it('forces unknown tails, empty orders and bindings without changes', () => {
    expect(save([['/а/g', 'о', 'o=1&s=3&t=bbb']], ['aaa'])[0][2]).toBe('D&o=1&s=3&t=bbb');
    expect(save([['/а/g', 'о', 's=1']])[0][2]).toBe('D&s=1');
    expect(save([['/г/g', 'д', 'o=1&s=1']])[0][2]).toBe('D&o=1&s=1');
  });
  it('forces track-only rules without tails', () => {
    expect(save([['/а/g', 'о', 'o=1']])[0][2]).toBe('D&o=1');
    expect(save([['/а/g', 'о', 'o=1&s=3']])[0][2]).toBe('o=1&s=3');
  });
  it('still forces D for the pure track rule whose preview shows a diff', () => {
    expect(save([['/abc/g', 'X', 'o=1']])[0][2]).toBe('D&o=1');
  });
  it('still rejects an invalid regexp', () => {
    expect(() => save([['/[/g', 'о', 'o=1&s=1']])).toThrow();
  });
  it('still drops rules with unknown options', () => {
    expect(save([['/а/g', 'о', 'o=1&s=1&x=2']])).toEqual([]);
  });
});
