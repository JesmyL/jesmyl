import { AccessRightRule } from './access-right-rule.enum';

export type UserAccessRightRules = Partial<Record<AccessRightRule, number>>;

export type AccessRightTitleEntry = {
  rule: AccessRightRule;
  title: string;
};

export type AccessRightTitleGroup = {
  title: string;
  rules: readonly AccessRightTitleEntry[];
};
