import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import {
  hasCmComTextReplacementRuleTrackOnlyEmptyTails,
  parseCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';

export const takeCmEditorComTabBroadcastSelectableTails = (
  tails: CmAudioTail[],
  rules: CmComTextReplacementRule[],
) =>
  tails.filter(tail =>
    rules.some(rule => {
      try {
        const options = parseCmComTextReplacementOptions(rule[2]);

        return (
          !options.disabled &&
          !!(options.scope & CmComTextReplacementScope.TrackSlides) &&
          !hasCmComTextReplacementRuleTrackOnlyEmptyTails(options) &&
          (!options.tails.length || options.tails.includes(tail))
        );
      } catch {
        return false;
      }
    }),
  );
