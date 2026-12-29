import { CmAudioTail } from 'shared/api';
import { CmComTextReplacementOptions } from './model';

export const hasCmComTextReplacementRuleEmptyOrders = (options: CmComTextReplacementOptions) => !options.orderWids.size;

export const hasCmComTextReplacementRuleNoLines = (options: CmComTextReplacementOptions) =>
  !options.hasSimple && !options.tails.length;

export const hasCmComTextReplacementRuleUnknownTails = (
  options: CmComTextReplacementOptions,
  knownTails: Set<CmAudioTail>,
) => options.tails.some(tail => !knownTails.has(tail));

export const hasCmComTextReplacementRuleDForcing = (
  options: CmComTextReplacementOptions,
  knownTails: Set<CmAudioTail>,
  hasNoChanges: boolean,
  hasInvalidSymbols: boolean,
  hasNamedGroupsError = false,
  hasUnusedNamedGroups = false,
) => {
  if (hasCmComTextReplacementRuleEmptyOrders(options)) return true;
  if (hasCmComTextReplacementRuleUnknownTails(options, knownTails)) return true;
  if (hasNoChanges) return true;
  if (hasInvalidSymbols) return true;
  if (hasNamedGroupsError) return true;
  if (hasUnusedNamedGroups) return true;

  return false;
};
