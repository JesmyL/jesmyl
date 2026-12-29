import { CmComTextReplacementRule } from 'shared/api';
import {
  insertCmComTextReplacementNamedGroups,
  parseCmComTextReplacementNamedGroups,
  splitCmComTextReplacementRegExp,
} from 'shared/utils/cm/com/textReplacement';
import { describe, expect, it } from 'vitest';
import { makeCmEditorComTabRpRegExpRule } from './regExpRule';

const storedRule: CmComTextReplacementRule = ['/(a)(b)/g', '$1$2', 'ng=x;y&o=1&s'];

describe('rp regexp input conversions', () => {
  it('displays the stored plain regexp in named form', () => {
    const namedGroups = parseCmComTextReplacementNamedGroups('x;y');
    const { pattern } = splitCmComTextReplacementRegExp(storedRule[0]);

    expect(insertCmComTextReplacementNamedGroups(pattern, namedGroups)).toBe('(?<x>a)(?<y>b)');
  });

  it('round-trips display back to the stored plain form and ng mapping', () => {
    const namedGroups = parseCmComTextReplacementNamedGroups('x;y');
    const { pattern, flags } = splitCmComTextReplacementRegExp(storedRule[0]);
    const display = insertCmComTextReplacementNamedGroups(pattern, namedGroups);
    const nextRule = makeCmEditorComTabRpRegExpRule(storedRule, display, flags);

    expect(nextRule).toEqual(['/(a)(b)/g', '$1$2', 'ng=x;y&o=1&s']);
  });

  it('derives positional ng from typed named groups and stores the plain regexp', () => {
    const rule: CmComTextReplacementRule = ['/(a)/g', '$1', 'o=1&s'];

    expect(makeCmEditorComTabRpRegExpRule(rule, '(a)(?<b>c)', 'gi')).toEqual(['/(a)(c)/gi', '$1', 'ng=;b&o=1&s']);
    expect(makeCmEditorComTabRpRegExpRule(rule, '(a)(b)', 'g')).toEqual(['/(a)(b)/g', '$1', 'o=1&s']);
    expect(makeCmEditorComTabRpRegExpRule(rule, '(?<b>a', 'g')).toBeNull();
    expect(makeCmEditorComTabRpRegExpRule(['/( )() ( )/g', '$1', 'o=1&s'], '(?<n> )() (?<n1> )', 'g')).toEqual([
      '/( )() ( )/g',
      '$1',
      'ng=n;;n1&o=1&s',
    ]);
  });

  it('converts named backreferences on save so the stored pattern compiles', () => {
    const rule: CmComTextReplacementRule = ['/(x)/g', '$1', 'o=1&s'];
    const nextRule = makeCmEditorComTabRpRegExpRule(rule, '(?<a>x)\\k<a>', 'g');

    expect(nextRule).toEqual(['/(x)\\1/g', '$1', 'ng=a&o=1&s']);
    expect(new RegExp('(x)\\1', 'g')).toBeInstanceOf(RegExp);
    expect(insertCmComTextReplacementNamedGroups('(x)\\1', new Map([['a', 1]]))).toBe('(?<a>x)\\k<a>');
  });

  it('rejects a named backreference missing from the mapping', () => {
    const rule: CmComTextReplacementRule = ['/(x)/g', '$1', 'o=1&s'];

    expect(makeCmEditorComTabRpRegExpRule(rule, '\\k<b>', 'g')).toBeNull();
  });
});
