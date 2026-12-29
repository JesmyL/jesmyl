import { StrRegExp } from 'regexpert';
import { describe, expect, it } from 'vitest';
import { insertCmComTextReplacementNamedGroups } from './insertNamedGroups';
import { takeCmComTextReplacementNamedBackrefsError } from './namedBackrefsError';
import { takeCmComTextReplacementNamedGroupsError } from './namedGroupsValidation';
import { parseCmComTextReplacementNamedGroups } from './parseNamedGroups';
import { parseCmComTextReplacementNamedPattern } from './parseNamedPattern';
import { parseCmComTextReplacementOptions } from './parseOptions';
import { replaceCmComTextReplacementNamedToNumeric } from './replaceNamedToNumeric';
import { replaceCmComTextReplacementNumericToNamed } from './replaceNumericToNamed';
import { takeCmComTextReplacementRuleUnusedNamedGroups } from './ruleNamedGroups';
import { serializeCmComTextReplacementNamedGroups } from './serializeNamedGroups';
import { takeCmComTextReplacementUnusedNamedGroups } from './takeUnusedNamedGroups';

describe('named groups options', () => {
  it('parses positional name lists and rejects malformed data', () => {
    expect([...parseCmComTextReplacementNamedGroups('n;;n1')]).toEqual([
      ['n', 1],
      ['n1', 3],
    ]);
    expect([...parseCmComTextReplacementNamedGroups(';b')]).toEqual([['b', 2]]);
    expect([...parseCmComTextReplacementNamedGroups('')]).toEqual([]);
    expect([...parseCmComTextReplacementNamedGroups(';;')]).toEqual([]);

    for (const bad of ['a:1', 'a:1;b:2', 'a;a', 'a;b;a', 'a b', 'a-b']) {
      expect(() => parseCmComTextReplacementNamedGroups(bad)).toThrow();
    }
  });

  it('serializes positional lists and trims trailing empty slots', () => {
    expect(
      serializeCmComTextReplacementNamedGroups(
        new Map([
          ['n', 1],
          ['n1', 3],
        ]),
      ),
    ).toBe('n;;n1');
    expect(
      serializeCmComTextReplacementNamedGroups(
        new Map([
          ['b', 2],
          ['a', 1],
        ]),
      ),
    ).toBe('a;b');
    expect(serializeCmComTextReplacementNamedGroups(new Map([['n', 1]]))).toBe('n');
    expect(serializeCmComTextReplacementNamedGroups(new Map())).toBe('');
  });

  it('round-trips the developer positional example', () => {
    const parsed = parseCmComTextReplacementNamedPattern('(?<n> )() (?<n1> )');

    expect(parsed.pattern).toBe('( )() ( )');
    expect(serializeCmComTextReplacementNamedGroups(parsed.namedGroups)).toBe('n;;n1');
    expect(insertCmComTextReplacementNamedGroups(parsed.pattern, parseCmComTextReplacementNamedGroups('n;;n1'))).toBe(
      '(?<n> )() (?<n1> )',
    );
  });

  it('strips named group syntax and derives standard group numbers', () => {
    const parsed = parseCmComTextReplacementNamedPattern('(a)(?<b>c)[(?<x>](?:d)(?<e>f)');

    expect(parsed.pattern).toBe('(a)(c)[(?<x>](?:d)(f)');
    expect([...parsed.namedGroups]).toEqual([
      ['b', 2],
      ['e', 3],
    ]);
  });

  it('keeps escaped parens and lookbehinds untouched', () => {
    const parsed = parseCmComTextReplacementNamedPattern('\\(?<x>(?<=a)(?<!b)(?<x>c)');

    expect(parsed.pattern).toBe('\\(?<x>(?<=a)(?<!b)(c)');
    expect([...parsed.namedGroups]).toEqual([['x', 1]]);
  });

  it('round-trips plain patterns and named groups both ways', () => {
    const plain = '(a)(c)(?:d)(f)';
    const namedGroups = new Map([
      ['b', 2],
      ['e', 3],
    ]);
    const display = insertCmComTextReplacementNamedGroups(plain, namedGroups);

    expect(display).toBe('(a)(?<b>c)(?:d)(?<e>f)');
    expect(parseCmComTextReplacementNamedPattern(display)).toEqual({ pattern: plain, namedGroups });
  });

  it('skips name insertion for escaped parens and char classes', () => {
    const plain = '\\(x)[(](a)';
    const namedGroups = new Map([['first', 1]]);

    expect(insertCmComTextReplacementNamedGroups(plain, namedGroups)).toBe('\\(x)[(](?<first>a)');
  });

  it('round-trips named and numeric backreferences', () => {
    const namedGroups = new Map([['a', 1]]);
    const parsed = parseCmComTextReplacementNamedPattern('(?<a>x)\\k<a>');

    expect(parsed).toEqual({ pattern: '(x)\\1', namedGroups });
    expect(insertCmComTextReplacementNamedGroups('(x)\\1', namedGroups)).toBe('(?<a>x)\\k<a>');
    expect(parseCmComTextReplacementNamedPattern(insertCmComTextReplacementNamedGroups('(x)\\1', namedGroups))).toEqual(
      { pattern: '(x)\\1', namedGroups },
    );
  });

  it('leaves numeric-only backreferences untouched', () => {
    expect(insertCmComTextReplacementNamedGroups('(x)\\1', new Map([['b', 2]]))).toBe('(x)\\1');
    expect(parseCmComTextReplacementNamedPattern('(?<b>x)\\1')).toEqual({
      pattern: '(x)\\1',
      namedGroups: new Map([['b', 1]]),
    });
  });

  it('keeps backreference conversions escape-safe and class-safe', () => {
    const namedGroups = new Map([['a', 1]]);

    expect(parseCmComTextReplacementNamedPattern('(?<a>x)\\\\k<a>')).toEqual({
      pattern: '(x)\\\\k<a>',
      namedGroups,
    });
    expect(insertCmComTextReplacementNamedGroups('(x)\\\\1', namedGroups)).toBe('(?<a>x)\\\\1');
    expect(parseCmComTextReplacementNamedPattern('(?<a>x)[\\1]')).toEqual({
      pattern: '(x)[\\1]',
      namedGroups,
    });
    expect(insertCmComTextReplacementNamedGroups('(x)[\\1]', namedGroups)).toBe('(?<a>x)[\\1]');
  });

  it('round-trips repeated saves with named and unknown backreferences', () => {
    const stored = '(x)\\1\\k<unknown>';

    expect(
      parseCmComTextReplacementNamedPattern(insertCmComTextReplacementNamedGroups(stored, new Map([['a', 1]]))),
    ).toEqual({
      pattern: stored,
      namedGroups: new Map([['a', 1]]),
    });
  });

  it('validates named backreferences against the mapping', () => {
    expect(takeCmComTextReplacementNamedBackrefsError('(?<a>x)\\k<a>', new Map([['a', 1]]))).toBeNull();
    expect(takeCmComTextReplacementNamedBackrefsError('(?<a>x)\\k<b>', new Map([['a', 1]]))).toBe('\\k<b>');
    expect(takeCmComTextReplacementNamedBackrefsError('\\\\k<b> [\\k<b>]', new Map())).toBeNull();
  });
});

describe('replaceTo conversions', () => {
  const namedGroups = new Map([
    ['кот', 1],
    ['пёс', 2],
  ]);

  it('converts numeric refs to named refs for mapped groups only', () => {
    expect(replaceCmComTextReplacementNumericToNamed('$1-$2-$3', namedGroups)).toBe('$<кот>-$<пёс>-$3');
  });

  it('keeps special placeholders and escaped dollars untouched', () => {
    expect(replaceCmComTextReplacementNumericToNamed("$$1 $& $1 $` $'", namedGroups)).toBe("$$1 $& $<кот> $` $'");
  });

  it('converts named refs back to numeric refs and leaves unknown names', () => {
    expect(replaceCmComTextReplacementNamedToNumeric('$<кот>-$<пёс>-$<нет>', namedGroups)).toBe('$1-$2-$<нет>');
    expect(replaceCmComTextReplacementNamedToNumeric('$$<кот>', namedGroups)).toBe('$$<кот>');
  });

  it('is stable on repeated load-save round-trips', () => {
    const stored = '$1 $$2 $& $<unknown> $2';
    const display = replaceCmComTextReplacementNumericToNamed(stored, namedGroups);

    expect(display).toBe('$<кот> $$2 $& $<unknown> $<пёс>');
    expect(replaceCmComTextReplacementNamedToNumeric(display, namedGroups)).toBe(stored);
  });
});

describe('named groups validation', () => {
  const regExp = '/(a)(b)/g' as StrRegExp;

  it('accepts valid positional names within the group count', () => {
    expect(takeCmComTextReplacementNamedGroupsError(regExp, 'x;y')).toBeNull();
    expect(takeCmComTextReplacementNamedGroupsError(regExp, null)).toBeNull();
    expect(takeCmComTextReplacementNamedGroupsError('/[/g' as StrRegExp, 'x')).toBeNull();
    expect(takeCmComTextReplacementNamedGroupsError(regExp, 'x;;')).toBeNull();
    expect(takeCmComTextReplacementNamedGroupsError(regExp, ';;')).toBeNull();
  });

  it('rejects malformed, duplicate and overflowing positional values', () => {
    expect(takeCmComTextReplacementNamedGroupsError(regExp, 'x:1')).not.toBeNull();
    expect(takeCmComTextReplacementNamedGroupsError(regExp, 'x;x')).not.toBeNull();
    expect(takeCmComTextReplacementNamedGroupsError(regExp, ';;x')).not.toBeNull();
    expect(takeCmComTextReplacementNamedGroupsError(regExp, 'x y')).not.toBeNull();
    expect(takeCmComTextReplacementNamedGroupsError('/(?<a>b)/g' as StrRegExp, 'x')).not.toBeNull();
    expect(takeCmComTextReplacementNamedGroupsError('/(?<a>b)/g' as StrRegExp, 'a')).toBeNull();
  });
});

describe('unused named groups', () => {
  it('lists mapped groups not referenced by the replacement', () => {
    const namedGroups = new Map([
      ['кот', 1],
      ['пёс', 2],
      ['дом', 3],
    ]);

    expect(takeCmComTextReplacementUnusedNamedGroups('$<кот> $2', namedGroups)).toEqual(['дом']);
    expect(takeCmComTextReplacementUnusedNamedGroups('$1 $2 $3', namedGroups)).toEqual([]);
    expect(takeCmComTextReplacementUnusedNamedGroups('$$1 $<нет>', namedGroups)).toEqual(['дом', 'кот', 'пёс']);
  });

  it('lists unused named groups of a rule from its options', () => {
    const options = parseCmComTextReplacementOptions('ng=кот;пёс&o=1&s');

    expect(takeCmComTextReplacementRuleUnusedNamedGroups(['/(a)(b)/g', '$1', 'ng=кот;пёс&o=1&s'], options)).toEqual([
      'пёс',
    ]);
    expect(takeCmComTextReplacementRuleUnusedNamedGroups(['/(a)(b)/g', '$<кот>', 'ng=кот;пёс&o=1&s'], options)).toEqual(
      ['пёс'],
    );
  });
});
