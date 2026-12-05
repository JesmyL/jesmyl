import { makeRegExp } from 'regexpert';
import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { parseCmComTextReplacementRegExp } from './checkRegExp';
import { CmComTextReplacementParsedRule } from './model';
import { parseCmComTextReplacementOptions } from './parseOptions';
import { hasCmComTextReplacementRuleTrackOnlyEmptyTails } from './ruleConditions';

export const makeCmComTextReplacementContextRules = (
  rules: CmComTextReplacementRule[],
  scope: CmComTextReplacementScope | 3,
  tail: CmAudioTail | nil,
  includeDisabled = false,
  includeTrackOnlyEmptyTails = false,
): CmComTextReplacementParsedRule[] =>
  rules.flatMap(rule => {
    try {
      const options = parseCmComTextReplacementOptions(rule[2]);
      const regExp = parseCmComTextReplacementRegExp(rule[0]);

      if (options.disabled && !includeDisabled) return [];
      // The per-rule preview must show changes of a pure track rule before its tails are bound.
      if (!includeTrackOnlyEmptyTails && hasCmComTextReplacementRuleTrackOnlyEmptyTails(options)) return [];
      if (!regExp || !(options.scope & scope)) return [];
      if (
        scope & CmComTextReplacementScope.TrackSlides &&
        tail &&
        options.tails.length &&
        !options.tails.includes(tail)
      )
        return [];

      return [{ reg: makeRegExp(regExp), replaceTo: rule[1], orderWids: options.orderWids }];
    } catch {
      return [];
    }
  });
