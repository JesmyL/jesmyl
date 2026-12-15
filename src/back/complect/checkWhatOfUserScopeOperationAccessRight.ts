import { LocalSokiAuth, SokiAuthLogin } from 'shared/api';
import { IndexAppAccessRightTitles } from 'shared/model/index/access-rights';
import { accessRightsCRUDOperations, CRUDOperation } from 'shared/utils/index/utils';
import WebSocket from 'ws';
import { throwIfNoUserScopeAccessRight } from './throwIfNoUserScopeAccessRight';

export const checkWhatOfUserScopeOperationAccessRight = async <
  Scope extends keyof IndexAppAccessRightTitles,
  Rule extends keyof OmitOwn<IndexAppAccessRightTitles[Scope], 'info'>,
>(
  selector: SokiAuthLogin | LocalSokiAuth | WebSocket | nil,
  scope: Scope,
  rule: Rule,
): Promise<Record<CRUDOperation, boolean>> => {
  const result = {} as Record<CRUDOperation, boolean>;

  for (const operation of accessRightsCRUDOperations) {
    try {
      if (await throwIfNoUserScopeAccessRight(selector, scope, rule, operation)) throw '';
      result[operation] = true;
    } catch (_e) {
      result[operation] = false;
    }
  }

  return result;
};
