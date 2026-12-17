import { StrRegExp } from 'regexpert';
import { CmAudioTail, CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope, CmComWid } from 'shared/api';
import { describe, expect, it } from 'vitest';
import {
  applyCmComTextReplacements,
  makeCmComTextReplacementContextRules,
  parseCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';

const rule = (regExp: string, replaceTo: string, options: string): CmComTextReplacementRule => [
  regExp as StrRegExp,
  replaceTo,
  options,
];
const simple = CmComTextReplacementScope.SimpleText;
const track = CmComTextReplacementScope.TrackSlides;
const tail = (value: string) => value as CmAudioTail;
const context = (ordw: number) => ({
  comw: 10 as CmComWid,
  m: 20,
  scope: simple,
  tail: null,
  ordw: ordw as CmComOrderWid,
});

describe('realistic stored rules', () => {
  it('keeps valid regexps with slashes, flags and empty patterns', () => {
    for (const regExp of ['/a\\/b/g', '/tempo/gi', '/b/y', '/x/dgimsuy', '/x/gimsv', '//', '//g', '/^$/g']) {
      expect(makeCmComTextReplacementContextRules([rule(regExp, '', 'o=2.3:12;2.6&s')], simple, null)).toHaveLength(1);
    }
  });
  it('keeps legacy simple flags and resolves tails with s=2', () => {
    for (const options of ['o=2.3&s=1', 'o=2.3&s=3', 'o=2.3&s', 'o=2.3:12;2.6&s']) {
      expect(makeCmComTextReplacementContextRules([rule('/a/g', '', options)], simple, null)).toHaveLength(1);
    }
    expect(makeCmComTextReplacementContextRules([rule('/a/g', '', 'o=2.3&s=2')], simple, null)).toEqual([]);
    const tailRule = [rule('/a/g', '', 'o=2.3:12&t=fb19')];
    expect(makeCmComTextReplacementContextRules(tailRule, track, tail('fb19'))).toHaveLength(1);
    expect(makeCmComTextReplacementContextRules(tailRule, track, tail('aaa'))).toEqual([]);
  });
  it('decodes legacy flags and parses suffixed wids', () => {
    expect(parseCmComTextReplacementOptions('o=2.3&s=1').hasSimple).toBe(true);
    expect(parseCmComTextReplacementOptions('o=2.3&s=2').hasSimple).toBe(false);
    expect(parseCmComTextReplacementOptions('o=2.3&s=3').hasSimple).toBe(true);
    expect(parseCmComTextReplacementOptions('o=2.3&s').hasSimple).toBe(true);
    expect([...parseCmComTextReplacementOptions('o=2.3:12;2.6&s').orderWids]).toEqual([
      [2.3, 12],
      [2.6, 0],
    ]);
  });
  it('uses rules in the cache key', () => {
    expect(applyCmComTextReplacements('абв', [rule('/а/g', 'А', 'o=3.1&s=1')], context(3.1))).toBe('Абв');
    expect(applyCmComTextReplacements('абв', [rule('/а/g', 'Б', 'o=3.1&s')], context(3.1))).toBe('Ббв');
  });
});
