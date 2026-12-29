import { Langi } from 'shared/api';
import { parseCmComTextReplacementHelpLine } from 'shared/utils/cm/com/textReplacement';
import { describe, expect, it } from 'vitest';
import { cmComRpValidationPatterns, takeCmComRpValidationConfig } from './validationConfig';

describe('rp validation config language texts', () => {
  it('serves both help texts for every language', () => {
    const configs = [
      takeCmComRpValidationConfig(Langi.Ru),
      takeCmComRpValidationConfig(Langi.En),
      takeCmComRpValidationConfig(Langi.Kz),
      takeCmComRpValidationConfig(Langi.Ua),
    ];

    configs.forEach(config => {
      expect(config.replaceToHelpText.length).toBeGreaterThan(0);
      expect(config.regExpHelpText.length).toBeGreaterThan(0);
      expect(config.placeholdersPattern).toBe(cmComRpValidationPatterns.placeholdersPattern);
      expect(config.allowedSymbolsPattern).toBe(cmComRpValidationPatterns.allowedSymbolsPattern);
    });
    expect(new Set(configs.map(config => config.replaceToHelpText)).size).toBe(4);
    expect(new Set(configs.map(config => config.regExpHelpText)).size).toBe(4);
    expect(takeCmComRpValidationConfig(Langi.En).replaceToHelpText).toContain('Allowed replacement symbols');
    expect(takeCmComRpValidationConfig(Langi.En).regExpHelpText).toContain('JavaScript regular expression');
    expect(takeCmComRpValidationConfig(Langi.Ru).regExpHelpText).toContain('(?<имя>...)');
  });

  it('delivers pairwise complete audited regexp help in all languages', () => {
    const configs = [Langi.Ru, Langi.En, Langi.Kz, Langi.Ua].map(langi => takeCmComRpValidationConfig(langi));
    const required = [
      '\\1',
      '\\k<',
      '\\u{',
      '\\uXXXX',
      '\\p{',
      '\\q{',
      '(?i:',
      '(?<имя>',
      '(?<=',
      '(?=',
      '[^',
      '\\d',
      '\\w',
      '\\s',
      '\\b',
      '\\B',
    ];
    const lineCounts = configs.map(config => config.regExpHelpText.split('\n').length);

    configs.forEach(config => {
      required.forEach(token => expect(config.regExpHelpText).toContain(token));
    });
    expect(new Set(lineCounts).size).toBe(1);
  });

  it('wraps literals with markers in both help texts in all languages', () => {
    const configs = [Langi.Ru, Langi.En, Langi.Kz, Langi.Ua].map(langi => takeCmComRpValidationConfig(langi));
    const replaceMarkers = ['{{$1}}', '{{$$}}', '{{$&}}', '{{$`}}', "{{$'}}", '{{$<имя>}}', '{{(?<имя>...)}}'];
    const regExpMarkers = [
      '{{(?<имя>...)}}',
      '{{$<имя>}}',
      '{{\\d}}',
      '{{[...]}}',
      '{{{n}}}',
      '{{{n,}}}',
      '{{{n,m}}}',
      '{{\\k<имя>}}',
      '{{\\b}}',
      '{{^}}',
      '{{$}}',
      '{{(?:...)}}',
      '{{(?=...)}}',
      '{{(?<=...)}}',
      '{{\\p{...}}}',
      '{{\\1}}',
      '{{\\q{...}}}',
      '{{(?i:...)}}',
    ];

    configs.forEach(config => {
      replaceMarkers.forEach(marker => expect(config.replaceToHelpText).toContain(marker));
      regExpMarkers.forEach(marker => expect(config.regExpHelpText).toContain(marker));
      `${config.replaceToHelpText}\n${config.regExpHelpText}`.split('\n').forEach(line => {
        parseCmComTextReplacementHelpLine(line).forEach(segment => {
          expect(segment.text).not.toContain('{{');
          expect(segment.text).not.toContain('}}');
        });
      });
    });
  });

  it('does not mention internal mechanics in any help text', () => {
    const configs = [Langi.Ru, Langi.En, Langi.Kz, Langi.Ua].map(langi => takeCmComRpValidationConfig(langi));
    const forbidden = [
      'ng=',
      'query-config',
      'хранятся',
      'сохраняются',
      'после сохранения',
      'опция ng',
      'опції ng',
      'ng опциясы',
      'stored as',
      'saved as',
      'via that mapping',
      'по этой карте',
      'за цією картою',
      'осы карта',
      'сақталады',
      'зберігаються',
    ];

    configs.forEach(config => {
      const texts = `${config.replaceToHelpText}\n${config.regExpHelpText}`.toLowerCase();
      forbidden.forEach(token => expect(texts).not.toContain(token.toLowerCase()));
      expect(config.replaceToHelpText).toContain('$$');
      expect(config.regExpHelpText).toContain('\\k<');
    });
  });

  it('falls back to Russian for a missing language', () => {
    const ru = takeCmComRpValidationConfig(Langi.Ru);

    expect(takeCmComRpValidationConfig()).toEqual(ru);
    expect(takeCmComRpValidationConfig(99 as Langi)).toEqual(ru);
  });
});
