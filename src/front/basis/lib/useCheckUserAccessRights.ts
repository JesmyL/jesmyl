import { indexIDB } from '$index/shared/state/index-idb';
import { useCallback } from 'react';
import { howMillisecondsInDay } from 'shared/const/ms';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { checkUserAccessRight, CRUDOperation } from 'shared/utils/index/utils';

export const useCheckUserAccessRights = () => {
  const rights = indexIDB.useValue.myAccessRightRules();

  return useCallback(
    (
      rule: AccessRightRule | AccessRightRule[],
      operation?: CRUDOperation | CRUDOperation[],
      /** one day access */
      createdAt?: number,
    ) => {
      if (createdAt && createdAt > Date.now() - howMillisecondsInDay) return true;

      return checkUserAccessRight(null, rights, rule, operation);
    },
    [rights],
  );
};
