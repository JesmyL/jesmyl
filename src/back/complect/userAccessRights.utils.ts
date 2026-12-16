import { LocalSokiAuth, SokiAuthLogin } from 'shared/api';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { checkIsNil, checkIsString } from 'shared/utils/checkIs';
import { checkUserAccessRight, CRUDOperation } from 'shared/utils/index/utils';
import WebSocket from 'ws';
import { sokiServer } from './soki/SokiServer';
import { makeUserAccessRightsByRole } from 'back/apps/index/tsjrpc.base/lib/makeUserAccessRights';
import { takeUserTiny } from 'back/apps/index/tinies/userTiny';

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

  return { userInfo, rights: await makeUserAccessRightsByRole(userInfo.r, userInfo.rights) };
};

export const checkAuthUserAccessRight = async (
  selector: SokiAuthLogin | LocalSokiAuth | WebSocket | nil,
  rule: AccessRightRule | AccessRightRule[],
  operation?: CRUDOperation | CRUDOperation[],
) => {
  const resolved = await resolveUserAccessRights(selector);

  if (!resolved) return false;

  return checkUserAccessRight(null, resolved.rights, rule, operation);
};
