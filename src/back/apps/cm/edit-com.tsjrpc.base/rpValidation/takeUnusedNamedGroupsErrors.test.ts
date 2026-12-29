import { Langi } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { takeCmComRpUnusedNamedGroupsErrors } from './takeUnusedNamedGroupsErrors';

describe('rp unused named groups errors', () => {
  it('builds localized messages for unused groups', () => {
    expect(takeCmComRpUnusedNamedGroupsErrors([['/(а)/g', 'б', 'o=1&s&ng=a']], Langi.Ru)).toEqual([
      'Неиспользуемая группа (?<a>',
    ]);
    expect(takeCmComRpUnusedNamedGroupsErrors([['/(а)/g', 'б', 'o=1&s&ng=a']], Langi.En)).toEqual([
      'Unused group (?<a>',
    ]);
  });

  it('skips rules that use their named groups and invalid options', () => {
    expect(takeCmComRpUnusedNamedGroupsErrors([['/(а)/g', '$<a>', 'o=1&s&ng=a']])).toEqual([]);
    expect(takeCmComRpUnusedNamedGroupsErrors([['/(а)/g', 'б', 'o=1&s&ng=a:1']])).toEqual([]);
    expect(takeCmComRpUnusedNamedGroupsErrors([['/(а)/g', 'б', 'o=1&s&x=1']])).toEqual([]);
  });
});
