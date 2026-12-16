import { LocalSokiAuth, SokiAuthLogin } from 'shared/api';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { accessRightsCRUDOperations, CRUDOperation } from 'shared/utils/index/utils';
import WebSocket from 'ws';
import { throwIfNoUserAccessRight } from './throwIfNoUserAccessRight';

export const checkWhatOfUserOperationAccessRight = async (
  selector: SokiAuthLogin | LocalSokiAuth | WebSocket | nil,
  rule: AccessRightRule,
): Promise<Record<CRUDOperation, boolean>> => {
  const result = {} as Record<CRUDOperation, boolean>;

  for (const operation of accessRightsCRUDOperations) {
    try {
      if (await throwIfNoUserAccessRight(selector, rule, operation)) throw '';
      result[operation] = true;
    } catch (_e) {
      result[operation] = false;
    }
  }

  return result;
};
