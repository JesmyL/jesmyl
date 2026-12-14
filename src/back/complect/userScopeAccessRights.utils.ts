import { takeUserRoleTiny } from 'back/apps/index/tinies/userRoleTiny';
import { takeUserTiny } from 'back/apps/index/tinies/userTiny';
import { LocalSokiAuth, SokiAuthLogin } from 'shared/api';
import { IndexAppAccessRightTitles } from 'shared/model/index/access-rights';
import { checkIsNil, checkIsString } from 'shared/utils/checkIs';
import { checkUserScopeAccessRight, CRUDOperation } from 'shared/utils/index/utils';
import WebSocket from 'ws';
import { sokiServer } from './soki/SokiServer';

export const resolveUserAccessRights = async (selector: SokiAuthLogin | LocalSokiAuth | WebSocket | nil) => {
  if (checkIsNil(selector)) return null;
  let login: SokiAuthLogin | nil;

  if (typeof selector === 'object' && 'login' in selector) {
    if (selector.login) login = selector.login;
  }

  if (checkIsString(selector)) {
    login = selector;
    const client = sokiServer.clientsByLogin.get(login)?.values().next().value;
    if (client == null) return null;
  }

  if (selector instanceof WebSocket) login = sokiServer.auths.get(selector)?.login;
  if (checkIsNil(login)) return null;

  const userInfo = await takeUserTiny({ l: login }, false);
  if (!userInfo) return null;

  return { userInfo, roleInfo: userInfo.r ? await takeUserRoleTiny({ n: userInfo.r }, false) : null };
};

export const checkAuthUserScopeAccessRight = async <
  Scope extends keyof IndexAppAccessRightTitles,
  Rule extends keyof OmitOwn<IndexAppAccessRightTitles[Scope], 'info'>,
>(
  selector: SokiAuthLogin | LocalSokiAuth | WebSocket | nil,
  scope: Scope,
  rule: Rule,
  operation?: CRUDOperation | CRUDOperation[],
) => {
  const resolved = await resolveUserAccessRights(selector);

  if (!resolved) return false;
  if (resolved.userInfo.r === 'TOP') return true;

  return checkUserScopeAccessRight(resolved.roleInfo?.r, resolved.userInfo.rights, scope, rule, operation);
};
