import { CmComTextReplacementRule } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { parseCmComTextReplacementOptions } from './parseOptions';
import { hasCmComTextReplacementRuleInvalidSymbols } from './ruleInvalidSymbols';
import { takeCmComTextReplacementInvalidSymbols } from './takeInvalidSymbols';

describe('takeCmComTextReplacementInvalidSymbols', () => {
  it('accepts clean text and the full whitelist', () => {
    expect(takeCmComTextReplacementInvalidSymbols('привет, мир!', '/а/g')).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('«да» „нет“ ’…’ -_.!():;"\'?\n', '/а/g')).toBeNull();
  });

  it('reports invalid characters and wraps them in brackets', () => {
    expect(takeCmComTextReplacementInvalidSymbols('Бог&', '/а/g')).toEqual({
      mistakes: '&',
      textWithIncorrects: 'Бог[&]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('Бог&%', '/а/g')).toEqual({
      mistakes: '&%',
      textWithIncorrects: 'Бог[&%]',
    });
  });

  it('accepts existing numbered backreferences', () => {
    expect(takeCmComTextReplacementInvalidSymbols('$1', '/(а)/g')).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('а$1&', '/(а)/g')).toEqual({
      mistakes: '&',
      textWithIncorrects: 'а$1[&]',
    });
  });

  it('rejects missing-group and special backreferences', () => {
    expect(takeCmComTextReplacementInvalidSymbols('$5', '/(а)(б)(в)/g')).toEqual({
      mistakes: '$5',
      textWithIncorrects: '[$5]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('$0', '/(а)/g')).toEqual({
      mistakes: '$0',
      textWithIncorrects: '[$0]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('$&', '/(а)/g')).toEqual({
      mistakes: '$&',
      textWithIncorrects: '[$&]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('$$', '/(а)/g')).toEqual({
      mistakes: '$$',
      textWithIncorrects: '[$$]',
    });
    expect(takeCmComTextReplacementInvalidSymbols('$`', '/(а)/g')).toEqual({
      mistakes: '$`',
      textWithIncorrects: '[$`]',
    });
    expect(takeCmComTextReplacementInvalidSymbols("$'", '/(а)/g')).toEqual({
      mistakes: "$'",
      textWithIncorrects: "[$']",
    });
  });

  it('skips the backreference check for an invalid regexp', () => {
    expect(takeCmComTextReplacementInvalidSymbols('привет', '/[/g')).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('$5', '/[/g')).toEqual({
      mistakes: '$5',
      textWithIncorrects: '[$5]',
    });
  });

  it('counts groups while skipping escapes, classes, lookarounds and non-capturing groups', () => {
    const pattern = '/(a)\\(b\\)[(c)](?:d)(?=e)(?!f)(?<=g)(?<!h)(i)/g';

    expect(takeCmComTextReplacementInvalidSymbols('$2', pattern)).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('$3', pattern)).toEqual({
      mistakes: '$3',
      textWithIncorrects: '[$3]',
    });
  });

  it('counts named capturing groups', () => {
    expect(takeCmComTextReplacementInvalidSymbols('$1', '/(?<x>а)/g')).toBeNull();
    expect(takeCmComTextReplacementInvalidSymbols('$2', '/(?<x>а)/g')).toEqual({
      mistakes: '$2',
      textWithIncorrects: '[$2]',
    });
  });

  it('respects the allow-symbols option', () => {
    const rule: CmComTextReplacementRule = ['/а/g', 'Бог&', 'o=1&s'];

    expect(hasCmComTextReplacementRuleInvalidSymbols(rule, parseCmComTextReplacementOptions('o=1&s'))).toBe(true);
    expect(hasCmComTextReplacementRuleInvalidSymbols(rule, parseCmComTextReplacementOptions('S&o=1&s'))).toBe(false);
  });
});
