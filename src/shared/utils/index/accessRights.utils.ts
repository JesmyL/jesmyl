import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { CRUDOperation } from 'shared/model/index/crud-operation.enum';
import { UserAccessRightRules } from 'shared/model/index/access-rights.model';

export const accessRightsCRUDOperations = [CRUDOperation.C, CRUDOperation.R, CRUDOperation.U, CRUDOperation.D];

export const takeAccessRightMaskBinary = (mask: number) => (mask >>> 0).toString(2).padStart(4, '0');

export const checkAccessRightBinary = (binary: string, operation: CRUDOperation) => binary[operation] === '1';

export const checkUserAccessRight = (
  roleRights: UserAccessRightRules | nil,
  userRights: UserAccessRightRules | nil,
  rule: AccessRightRule | AccessRightRule[],
  operation: CRUDOperation | CRUDOperation[] = CRUDOperation.R,
) => {
  try {
    const rules = Array.isArray(rule) ? rule : [rule];
    const operationList = Array.isArray(operation) ? operation : [operation];

    if (operationList.length === 0 || rules.length === 0) return false;

    for (const ruleItem of rules) {
      const binary = takeAccessRightMaskBinary(userRights?.[ruleItem] ?? roleRights?.[ruleItem] ?? 0);
      const generalBinary =
        ruleItem === AccessRightRule.GeneralAll
          ? null
          : takeAccessRightMaskBinary(
              userRights?.[AccessRightRule.GeneralAll] ?? roleRights?.[AccessRightRule.GeneralAll] ?? 0,
            );

      for (const operationItem of operationList) {
        if (checkAccessRightBinary(binary, operationItem)) continue;
        // Отсутствующий бит правила разрешается маской «Ко всему», кроме проверки самого «Ко всему».
        if (generalBinary && checkAccessRightBinary(generalBinary, operationItem)) continue;
        return false;
      }
    }

    return true;
  } catch (_) {
    return false;
  }
};

export const switchCRUDAccesRightValue = (prev: number, operation: CRUDOperation) => {
  const accessArr = takeAccessRightMaskBinary(prev).split('');
  accessArr[operation] = +accessArr[operation] ? '0' : '1';
  return parseInt(accessArr.join(''), 2);
};
