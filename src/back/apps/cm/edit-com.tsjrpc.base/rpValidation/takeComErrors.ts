import { CmComTextReplacementRule, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { takeCmComRpNamedGroupsErrors } from './takeNamedGroupsErrors';
import { takeCmComRpOrderErrors } from './takeOrderErrors';
import { takeCmComRpUnusedNamedGroupsErrors } from './takeUnusedNamedGroupsErrors';

export const takeCmComRpComErrors = (com: CmCom, rules: CmComTextReplacementRule[], langi?: Langi): string[] => [
  ...takeCmComRpOrderErrors(com, rules, langi),
  ...takeCmComRpNamedGroupsErrors(rules, langi),
  ...takeCmComRpUnusedNamedGroupsErrors(rules, langi),
];
