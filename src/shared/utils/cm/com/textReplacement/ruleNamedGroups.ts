import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from './model';
import { takeCmComTextReplacementNamedGroupsError } from './namedGroupsValidation';
import { takeCmComTextReplacementNamedGroups } from './parseNamedGroups';
import { takeCmComTextReplacementUnusedNamedGroups } from './takeUnusedNamedGroups';

export const hasCmComTextReplacementRuleNamedGroupsError = (
  rule: CmComTextReplacementRule,
  options: CmComTextReplacementOptions,
) => takeCmComTextReplacementNamedGroupsError(rule[0], options.namedGroups) !== null;

export const takeCmComTextReplacementRuleUnusedNamedGroups = (
  rule: CmComTextReplacementRule,
  options: CmComTextReplacementOptions,
) => takeCmComTextReplacementUnusedNamedGroups(rule[1], takeCmComTextReplacementNamedGroups(options.namedGroups));
