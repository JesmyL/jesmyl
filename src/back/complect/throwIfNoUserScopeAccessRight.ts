import { backLocaleError } from 'back/locales/back';
import { LocalSokiAuth, SokiAuthLogin } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { IndexAppAccessRightTitles } from 'shared/model/index/access-rights';
import { checkUserScopeAccessRight, CRUDOperation } from 'shared/utils/index/utils';
import WebSocket from 'ws';
import { resolveUserAccessRights } from './userScopeAccessRights.utils';

export const throwIfNoUserScopeAccessRight = async <
  Scope extends keyof IndexAppAccessRightTitles,
  Rule extends keyof OmitOwn<IndexAppAccessRightTitles[Scope], 'info'>,
>(
  selector: SokiAuthLogin | LocalSokiAuth | WebSocket | nil,
  scope: Scope,
  rule: Rule,
  operation?: CRUDOperation | CRUDOperation[],
) => {
  const resolved = await resolveUserAccessRights(selector);

  if (resolved) {
    if (resolved.userInfo.r === 'TOP') return false;
    if (checkUserScopeAccessRight(resolved.roleInfo?.r, resolved.userInfo.rights, scope, rule, operation)) return false;
  }

  throw backLocaleError(BackLocaleKey.NoAccess);
};

export const throwIfNotTopUser = async (login: SokiAuthLogin) => {
  const resolved = await resolveUserAccessRights(login);
  if (resolved?.userInfo.r !== 'TOP') throw backLocaleError(BackLocaleKey.NoAccess);
};
