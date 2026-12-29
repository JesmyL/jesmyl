import { defaultQueryClient } from '#basis/config/queryClient';
import { QueryKey } from '#basis/model/QueryKey.model';
import { CmComTextReplacementRule } from 'shared/api';
import { displayableTextBlockCharsStr, textBlockAvailSymbolsStr } from 'shared/utils/cm/com/const';
import { parseCmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { beforeEach, describe, expect, it } from 'vitest';
import { takeCmEditorComTabRpRuleInvalidSymbols } from './invalidSymbols';

const rule: CmComTextReplacementRule = ['/(a)/g', '$<x>', 'o=1&s&ng=x'];
const options = parseCmComTextReplacementOptions(rule[2]);
const config = {
  placeholdersPattern: "\\$\\d+|\\$[&$`']|\\$<[^>]*>|\\\\k<[^>]*>",
  allowedSymbolsPattern: `${displayableTextBlockCharsStr}${textBlockAvailSymbolsStr}`,
  replaceToHelpText: 'help',
  regExpHelpText: 'regExpHelp',
};

describe('rp live replace validation config', () => {
  beforeEach(() => defaultQueryClient.removeQueries({ queryKey: [QueryKey.CmEditorRpValidationConfig] }));

  it('is neutral until the validation config arrives', () => {
    const result = takeCmEditorComTabRpRuleInvalidSymbols(rule, options, '~ &');

    expect(result.invalidSymbols).toBeNull();
    expect(result.isError).toBe(false);
  });

  it('validates symbols and named placeholders after the config arrives', () => {
    defaultQueryClient.setQueryData([QueryKey.CmEditorRpValidationConfig], config);

    expect(takeCmEditorComTabRpRuleInvalidSymbols(rule, options, "$<x> $1 $& $` $'").invalidSymbols).toBeNull();
    expect(takeCmEditorComTabRpRuleInvalidSymbols(rule, options, "$0 $' $<y>").invalidSymbols).not.toBeNull();
    expect(takeCmEditorComTabRpRuleInvalidSymbols(rule, options, '~').isError).toBe(true);
  });

  it('passes the live value into the error report', () => {
    defaultQueryClient.setQueryData([QueryKey.CmEditorRpValidationConfig], config);

    expect(takeCmEditorComTabRpRuleInvalidSymbols(rule, options, 'а~б').invalidSymbols).toEqual({
      mistakes: '~',
      textWithIncorrects: 'а[~]б',
    });
  });

  it('keeps named regexp backreferences neutral before config and mapped after it', () => {
    expect(takeCmEditorComTabRpRuleInvalidSymbols(rule, options, '\\k<x> \\k<y>').invalidSymbols).toBeNull();
    defaultQueryClient.setQueryData([QueryKey.CmEditorRpValidationConfig], config);

    expect(takeCmEditorComTabRpRuleInvalidSymbols(rule, options, '\\k<x>').invalidSymbols).toBeNull();
    expect(takeCmEditorComTabRpRuleInvalidSymbols(rule, options, '\\k<y>').invalidSymbols).toEqual({
      mistakes: '\\k<y>',
      textWithIncorrects: '[\\k<y>]',
    });
  });

  it('rejects $$ without S and allows it with the symbols flag', () => {
    defaultQueryClient.setQueryData([QueryKey.CmEditorRpValidationConfig], config);

    const invalid = takeCmEditorComTabRpRuleInvalidSymbols(rule, options, '$$');

    expect(invalid.invalidSymbols).toEqual({ mistakes: '$$', textWithIncorrects: '[$$]' });
    expect(invalid.isError).toBe(true);
    const allowedOptions = parseCmComTextReplacementOptions('S&o=1&s&ng=x');
    const allowed = takeCmEditorComTabRpRuleInvalidSymbols(rule, allowedOptions, '$$');

    expect(allowed.isError).toBe(false);
    expect(allowed.isVisible).toBe(true);
  });
});
