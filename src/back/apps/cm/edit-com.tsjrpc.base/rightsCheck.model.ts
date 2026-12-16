import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { CRUDOperation } from 'shared/utils/index/utils';

export type AccessRightRuleCheck = AccessRightRule | [AccessRightRule, CRUDOperation];
