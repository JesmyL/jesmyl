import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';
import { hasRuleTrackLine } from './hasRuleTrackLine';
import { parseCmComTextReplacementOptions } from './parseOptions';

export const takeCmComSimpleRulesNotTrackApplied = (rules: CmComTextReplacementRule[], tail: CmAudioTail | nil) =>
  rules.filter(rule => {
    try {
      const options = parseCmComTextReplacementOptions(rule[2]);

      if (!options.hasSimple) return false;

      return !hasRuleTrackLine(options, tail);
    } catch {
      return true;
    }
  });
