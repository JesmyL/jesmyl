import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { takeCmComTextReplacementRegExp } from './cachedRegExp';
import { hasRuleTrackLine } from './hasRuleTrackLine';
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
      const reg = takeCmComTextReplacementRegExp(rule[0]);

      if (options.disabled && !includeDisabled) return [];

      const isLineless = hasCmComTextReplacementRuleNoLines(options);
      const hasTrackLine = hasRuleTrackLine(options, tail);
      const matchesScope =
        (scope & CmComTextReplacementScope.SimpleText && options.hasSimple) ||
        (scope & CmComTextReplacementScope.TrackSlides && hasTrackLine);

      if (!matchesScope && !(includeLineless && isLineless)) return [];

      return [{ reg, replaceTo: rule[1], orderWids: options.orderWids }];
    } catch {
      return [];
    }
  });
