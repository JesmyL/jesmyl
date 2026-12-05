import { CmAudioTail, CmComTextReplacementScope } from 'shared/api';
import { CmComTextReplacementOptions } from './model';

export const hasCmComTextReplacementRuleEmptyOrders = (options: CmComTextReplacementOptions) => !options.orderWids.size;

export const hasCmComTextReplacementRuleTrackOnlyScope = (options: CmComTextReplacementOptions) =>
  !!(options.scope & CmComTextReplacementScope.TrackSlides) &&
  !(options.scope & CmComTextReplacementScope.SimpleText);

export const hasCmComTextReplacementRuleTrackOnlyEmptyTails = (options: CmComTextReplacementOptions) =>
  hasCmComTextReplacementRuleTrackOnlyScope(options) && !options.tails.length;

export const hasCmComTextReplacementRuleStaleTails = (options: CmComTextReplacementOptions) =>
  options.tails.length > 0 && !(options.scope & CmComTextReplacementScope.TrackSlides);

export const hasCmComTextReplacementRuleUnknownTails = (
  options: CmComTextReplacementOptions,
  knownTails: Set<CmAudioTail>,
) => options.tails.some(tail => !knownTails.has(tail));

export const hasCmComTextReplacementRuleDForcing = (
  options: CmComTextReplacementOptions,
  knownTails: Set<CmAudioTail>,
  hasNoChanges: boolean,
) => {
  if (hasCmComTextReplacementRuleEmptyOrders(options)) return true;
  if (hasCmComTextReplacementRuleTrackOnlyEmptyTails(options)) return true;
  if (hasCmComTextReplacementRuleUnknownTails(options, knownTails)) return true;
  if (hasNoChanges && options.orderWids.size) return true;

  return hasCmComTextReplacementRuleStaleTails(options) && !options.tails.some(tail => knownTails.has(tail));
};
