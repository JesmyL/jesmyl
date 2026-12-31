import { CmComTextReplacementRule, IExportableCom, Langi } from 'shared/api';
import { Bool } from 'shared/enums';
import { describe, expect, it } from 'vitest';
import { takeCmComRpSaveRules } from './saveRules';

const makeCom = (audio: string[] = [], text = 'а', isVisible = true) =>
  ({
    l: Langi.Ru,
    al: audio,
    t: [text],
    c: [],
    o: [{ w: 1, t: 0, v: isVisible ? Bool.True : Bool.False }],
  }) as unknown as IExportableCom;

const save = (rules: CmComTextReplacementRule[], audio: string[] = [], text = 'а', isVisible = true) =>
  takeCmComRpSaveRules(makeCom(audio, text, isVisible), rules);

describe('rp save rules', () => {
  it('forces the disabled flag for rules with invalid replacement symbols', () => {
    const rules = save([
      ['/а/g', 'о', 'o=1&s'],
      ['/о/g', '~', 'o=1&s'],
    ]);
    expect(rules[0][2]).toBe('o=1&s');
    expect(rules[1][2]).toBe('D&o=1&s');
  });
  it('does not force invalid replacement symbols when the allow-symbols flag is set', () => {
    expect(save([['/а/g', '~', 'o=1&s']])[0][2]).toBe('D&o=1&s');
    expect(save([['/а/g', '~', 'S&o=1&s']])[0][2]).toBe('S&o=1&s');
  });
  it('checks numbered backreferences against the rule regexp groups', () => {
    expect(save([['/(а)/g', '$1$1', 'o=1&s']])[0][2]).toBe('o=1&s');
    expect(save([['/(а)/g', '$2', 'o=1&s']])[0][2]).toBe('D&o=1&s');
  });
  it('keeps clean rules enabled', () => {
    expect(save([['/а/g', 'о', 'o=1&s']])[0][2]).toBe('o=1&s');
  });
  it('keeps tails valid regardless of the simple flag', () => {
    expect(save([['/а/g', 'о', 'o=1&s&t=aaa']], ['aaa'])[0][2]).toBe('o=1&s&t=aaa');
    expect(save([['/а/g', 'о', 'o=1&s=1&t=aaa']], ['aaa'])[0][2]).toBe('o=1&s&t=aaa');
  });
  it('forces unknown tails, empty orders and bindings without changes', () => {
    expect(save([['/а/g', 'о', 'o=1&s=3&t=bbb']], ['aaa'])[0][2]).toBe('D&o=1&s&t=bbb');
    expect(save([['/а/g', 'о', 's=1']])[0][2]).toBe('D&s');
    expect(save([['/г/g', 'д', 'o=1&s=1']])[0][2]).toBe('D&o=1&s');
  });
  it('forces lineless rules through the no-changes path', () => {
    expect(save([['/а/g', 'о', 'o=1']])[0][2]).toBe('D&o=1');
    expect(save([['/а/g', 'о', 'o=1&s=3']])[0][2]).toBe('o=1&s');
  });
  it('forces D for a lineless rule even when its regexp would match', () => {
    expect(save([['/а/g', 'я', 'o=1']])[0][2]).toBe('D&o=1');
  });
  it('does not force a track rule that changes at least one of its lines', () => {
    const rules: CmComTextReplacementRule[] = [
      ['/а/g', 'аб', 'o=1&s=2&t=aaa'],
      ['/аб/g', 'я', 'o=1&s=2&t=aaa;bbb'],
    ];
    expect(save(rules, ['aaa', 'bbb'])).toEqual(rules.map(([r, to, options]) => [r, to, options.replace('&s=2', '')]));
  });
  it('still rejects an invalid regexp', () => {
    expect(() => save([['/[/g', 'о', 'o=1&s']])).toThrow();
  });
  it('still drops rules with unknown options', () => {
    expect(save([['/а/g', 'о', 'o=1&s&x=2']])).toEqual([]);
  });
  it('canonicalizes positional named groups and keeps valid named placeholders', () => {
    expect(save([['/(а)/g', '$<x>$<x>!', 'o=1&s&ng=x']])[0]).toEqual(['/(а)/g', '$<x>$<x>!', 'ng=x&o=1&s']);
    expect(save([['/(а)(б)/g', '$<x>$<y>!', 'o=1&s&ng=x;y']], [], 'аб')[0][2]).toBe('ng=x;y&o=1&s');
    expect(save([['/(а)(б)/g', '$<x>$<y>!', 'o=1&s&ng=x;y;;']], [], 'аб')[0][2]).toBe('ng=x;y&o=1&s');
  });
  it('forces D for malformed or inconsistent named groups', () => {
    expect(save([['/а/g', 'о', 'o=1&s&ng=bad:1']])[0][2]).toBe('D&ng=bad:1&o=1&s');
    expect(save([['/(а)/g', 'о', 'o=1&s&ng=a;a']])[0][2]).toBe('D&ng=a;a&o=1&s');
    expect(save([['/(а)/g', 'о', 'o=1&s&ng=;a']])[0][2]).toBe('D&ng=;a&o=1&s');
    expect(save([['/(а)/g', 'о', 'o=1&s&ng=a b']])[0][2]).toBe('D&ng=a b&o=1&s');
  });
  it('forces D for a named placeholder missing from ng', () => {
    expect(save([['/(а)/g', '$<y>$<y>', 'o=1&s&ng=x']])[0][2]).toBe('D&ng=x&o=1&s');
  });
  it('forces D for unused named groups', () => {
    expect(save([['/(а)(б)/g', '$1!', 'o=1&s&ng=x;y']], [], 'аб')[0][2]).toBe('D&ng=x;y&o=1&s');
    expect(save([['/(а)(б)/g', '$1$2!', 'o=1&s&ng=x;y']], [], 'аб')[0][2]).toBe('ng=x;y&o=1&s');
  });
  it('derives positional ng and strips named group syntax on save', () => {
    expect(save([['/(?<x>а)/g', '$<x>о', 'o=1&s']])[0]).toEqual(['/(а)/g', '$1о', 'ng=x&o=1&s']);
    expect(save([['/( )() (?<n1> )/g', '$<n1>о', 'o=1&s']], [], '   ')[0]).toEqual([
      '/( )() ( )/g',
      '$3о',
      'ng=;;n1&o=1&s',
    ]);
  });
  it('converts named backreferences to numeric ones on save', () => {
    expect(save([['/(?<a>а)\\k<a>/g', '$<a>', 'o=1&s']], [], 'аа')[0]).toEqual(['/(а)\\1/g', '$1', 'ng=a&o=1&s']);
  });
  it('treats hidden bound blocks as change targets', () => {
    expect(save([['/а/g', 'о', 'o=1&s']], [], 'а', false)[0][2]).toBe('o=1&s');
    expect(save([['/г/g', 'д', 'o=1&s']], [], 'а', false)[0][2]).toBe('D&o=1&s');
  });
});
