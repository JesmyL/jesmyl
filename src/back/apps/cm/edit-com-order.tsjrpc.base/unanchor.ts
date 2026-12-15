import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoUserScopeAccessRight } from 'back/complect/throwIfNoUserScopeAccessRight';
import { backLocaleError } from 'back/locales/back';
import { CmEditComOrderTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-order.tsjrpc.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { checkIsNil } from 'shared/utils/checkIs';
import { cmComOrderCheckRepeatsHavePortalHalves } from 'shared/utils/cm/repeat-keys';
import { comparableAnchorKeys } from './anchor.utils';
import { copyMissingOrdValues, preserveFamilyOnUnanchor } from './unanchor.utils';
import { modifyOrd, ModifyOrdParent } from './utils';

export const cmEditComOrderServerTsjrpcUnanchor = {
  unsetAnchor: modifyOrd(ModifyOrdParent.Self, 'COM_ORD', async (ord, getCmComOrd, { kind }, { auth }, com) => {
    await throwIfNoUserScopeAccessRight(auth, 'cm', 'COM_ORDL', 'U');

    if (kind == null) throw backLocaleError(BackLocaleKey.CmComOrderUnknownKind);

    const target = com.o?.find(targetOrd => targetOrd.w === ord.a);

    if (checkIsNil(target)) throw backLocaleError(BackLocaleKey.CmComOrderTargetNotFound);
    if (cmComOrderCheckRepeatsHavePortalHalves(ord.r))
      throw backLocaleError(BackLocaleKey.CmComOrderAnchorHasPortalRepeats);

    preserveFamilyOnUnanchor(com, ord, target, () => {
      copyMissingOrdValues(ord, target, comparableAnchorKeys);

      delete ord.a;
      ord.k = kind;
    });

    const title = getCmComOrd().me.header();

    return backLocaleError(BackLocaleKey.CmComOrdRefUnset, { b: title });
  }),
} satisfies ServerTsjrpcSatisfy<CmEditComOrderTsjrpcModel>;
