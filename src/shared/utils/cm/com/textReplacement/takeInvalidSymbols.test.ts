import { CmComTextReplacementRule } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { displayableTextBlockCharsStr, textBlockAvailSymbolsStr } from '../const';
import { parseCmComTextReplacementOptions } from './parseOptions';
import { hasCmComTextReplacementRuleInvalidSymbols } from './ruleInvalidSymbols';
import { takeCmComTextReplacementInvalidSymbols } from './takeInvalidSymbols';

const patterns = {
  placeholdersPattern: "\\$\\d+|\\$[&$`']|\\$<[^>]*>|\\\\k<[^>]*>",
  allowedSymbolsPattern: `${displayableTextBlockCharsStr}${textBlockAvailSymbolsStr}`,
};
const namedGroups = new Map([['имя', 1]]);

describe('takeCmComTextReplacementInvalidSymbols', () => {
  it('accepts clean text and the full whitelist', () => {
    expect(takeCmComTextReplacementInvalidSymbols('привет, мир!', '/а/g', patterns)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('«да» „нет“ ’…’ -_.!():;"\'?\n', '/а/g', patterns)).toBeNull();
  });

  it('reports invalid characters and wraps them in brackets', () => {
    expect(takeCmComTextReplacementInvalidSymbols('Бог&', '/а/g', patterns)).toEqual({
      mistakes: '&',
      textWithIncorrects: 'Бог[&]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('Бог&%', '/а/g', patterns)).toEqual({
      mistakes: '&%',
      textWithIncorrects: 'Бог[&%]',
    });
  });

  it('accepts existing numbered backreferences and masks them as whole units', () => {
    expect(takeCmComTextReplacementInvalidSymbols('$1', '/(а)/g', patterns)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('а$1&', '/(а)/g', patterns)).toEqual({
      mistakes: '&',
      textWithIncorrects: 'а$1[&]',
    });
  });

  it('accepts all special placeholders except $$ as whole units', () => {
    expect(takeCmComTextReplacementInvalidSymbols('$&', '/(а)/g', patterns)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('$`', '/(а)/g', patterns)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols("$'", '/(а)/g', patterns)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols("$&$`$'", '/[/g', patterns)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('а$&', '/(а)/g', patterns)).toBeNull();
  });

  it('rejects $$ without the symbols flag and accepts it with S', () => {
    expect(takeCmComTextReplacementInvalidSymbols('$$', '/(а)/g', patterns)).toEqual({
      mistakes: '$$',
      textWithIncorrects: '[$$]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('$$$1', '/(а)/g', patterns)).toEqual({
      mistakes: '$$',
      textWithIncorrects: '[$$]$1',
    });
    expect(takeCmComTextReplacementInvalidSymbols('$$$$', '/(а)/g', patterns)).toEqual({
      mistakes: '$$$$',
      textWithIncorrects: '[$$][$$]',
    });
    const rule: CmComTextReplacementRule = ['/(а)/g', '$$', 'o=1&s'];

    expect(hasCmComTextReplacementRuleInvalidSymbols(rule, parseCmComTextReplacementOptions('o=1&s'), patterns)).toBe(
      true,
    );
    expect(hasCmComTextReplacementRuleInvalidSymbols(rule, parseCmComTextReplacementOptions('S&o=1&s'), patterns)).toBe(
      false,
    );
  });

  it('rejects $0 and missing-group numbered backreferences', () => {
    expect(takeCmComTextReplacementInvalidSymbols('$0', '/(а)/g', patterns)).toEqual({
      mistakes: '$0',
      textWithIncorrects: '[$0]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('$5', '/(а)(б)(в)/g', patterns)).toEqual({
      mistakes: '$5',
      textWithIncorrects: '[$5]',
    });
  });

  it('accepts named backreferences only when the name is mapped in ng', () => {
    expect(takeCmComTextReplacementInvalidSymbols('$<имя>', '/(а)/g', patterns, namedGroups)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('$<другое>', '/(а)/g', patterns, namedGroups)).toEqual({
      mistakes: '$<другое>',
      textWithIncorrects: '[$<другое>]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('$<имя>', '/а/g', patterns, namedGroups)).toEqual({
      mistakes: '$<имя>',
      textWithIncorrects: '[$<имя>]',
    });
  });

  it('accepts mapped named regexp backreferences as whole units', () => {
    expect(takeCmComTextReplacementInvalidSymbols('\\k<имя>', '/(а)/g', patterns, namedGroups)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('\\k<другое>', '/(а)/g', patterns, namedGroups)).toEqual({
      mistakes: '\\k<другое>',
      textWithIncorrects: '[\\k<другое>]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('а\\k<имя>&', '/(а)/g', patterns, namedGroups)).toEqual({
      mistakes: '&',
      textWithIncorrects: 'а\\k<имя>[&]',
    });
  });

  it('skips the link checks for an invalid regexp but keeps special placeholders valid', () => {
    expect(takeCmComTextReplacementInvalidSymbols('привет', '/[/g', patterns)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('$5', '/[/g', patterns)).toEqual({
      mistakes: '$5',
      textWithIncorrects: '[$5]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('$<имя>', '/[/g', patterns, namedGroups)).toEqual({
      mistakes: '$<имя>',
      textWithIncorrects: '[$<имя>]',
    });
  });

  it('counts groups while skipping escapes, classes, lookarounds and non-capturing groups', () => {
    const pattern = '/(a)\\(b\\)[(c)](?:d)(?=e)(?!f)(?<=g)(?<!h)(i)/g';

    expect(takeCmComTextReplacementInvalidSymbols('$2', pattern, patterns)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('$3', pattern, patterns)).toEqual({
      mistakes: '$3',
      textWithIncorrects: '[$3]',
    });
  });

  it('counts named capturing groups', () => {
    expect(takeCmComTextReplacementInvalidSymbols('$1', '/(?<x>а)/g', patterns)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('$2', '/(?<x>а)/g', patterns)).toEqual({
      mistakes: '$2',
      textWithIncorrects: '[$2]',
    });
  });

  it('respects the allow-symbols option', () => {
    const rule: CmComTextReplacementRule = ['/а/g', 'Бог&', 'o=1&s'];

    expect(hasCmComTextReplacementRuleInvalidSymbols(rule, parseCmComTextReplacementOptions('o=1&s'), patterns)).toBe(
      true,
    );
    expect(hasCmComTextReplacementRuleInvalidSymbols(rule, parseCmComTextReplacementOptions('S&o=1&s'), patterns)).toBe(
      false,
    );
  });
});
