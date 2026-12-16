import { backLocaleError } from 'back/locales/back';
import { LocalSokiAuth, SokiAuthLogin } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { checkUserAccessRight, CRUDOperation } from 'shared/utils/index/utils';
import WebSocket from 'ws';
import { resolveUserAccessRights } from './userAccessRights.utils';

export const throwIfNoUserAccessRight = async (
  selector: SokiAuthLogin | LocalSokiAuth | WebSocket | nil,
  rule: AccessRightRule | AccessRightRule[],
  operation?: CRUDOperation | CRUDOperation[],
) => {
  const resolved = await resolveUserAccessRights(selector);

  if (resolved && checkUserAccessRight(null, resolved.rights, rule, operation)) return false;

  throw backLocaleError(BackLocaleKey.NoAccess);
};

export const throwIfNoGeneralAllAccess = async (selector: SokiAuthLogin | LocalSokiAuth | WebSocket | nil) => {
  const resolved = await resolveUserAccessRights(selector);

  if (!resolved || !checkUserAccessRight(null, resolved.rights, AccessRightRule.GeneralAll, CRUDOperation.R))
    throw backLocaleError(BackLocaleKey.NoAccess);
};
