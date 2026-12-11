import { makeRegExp } from 'regexpert';
import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { parseCmComTextReplacementRegExp } from './checkRegExp';
import { CmComTextReplacementParsedRule } from './model';
import { parseCmComTextReplacementOptions } from './parseOptions';
import { hasCmComTextReplacementRuleNoLines } from './ruleConditions';

export const makeCmComTextReplacementContextRules = (
  rules: CmComTextReplacementRule[],
  scope: CmComTextReplacementScope | 3,
  tail: CmAudioTail | nil,
  includeDisabled = false,
  includeLineless = false,
): CmComTextReplacementParsedRule[] =>
  rules.flatMap(rule => {
    try {
      const options = parseCmComTextReplacementOptions(rule[2]);
      const regExp = parseCmComTextReplacementRegExp(rule[0]);

      if (options.disabled && !includeDisabled) return [];
      if (!regExp) return [];

      const isLineless = hasCmComTextReplacementRuleNoLines(options);
      const hasTrackLine = options.tails.length > 0 && (tail == null || options.tails.includes(tail));
      const matchesScope =
        (scope & CmComTextReplacementScope.SimpleText && options.hasSimple) ||
        (scope & CmComTextReplacementScope.TrackSlides && hasTrackLine);

      if (!matchesScope && !(includeLineless && isLineless)) return [];

      return [{ reg: makeRegExp(regExp), replaceTo: rule[1], orderWids: options.orderWids }];
    } catch {
      return [];
    }
  });
