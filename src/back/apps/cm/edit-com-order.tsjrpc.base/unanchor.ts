import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { backLocaleError } from 'back/locales/back';
import { CmEditComOrderTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-order.tsjrpc.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { checkIsNil } from 'shared/utils/checkIs';
import { cmComOrderCheckRepeatsHavePortalHalves } from 'shared/utils/cm/repeat-keys';
import { comparableAnchorKeys } from './anchor.utils';
import { copyMissingOrdValues, preserveFamilyOnUnanchor } from './unanchor.utils';
import { modifyOrd, ModifyOrdParent } from './utils';

export const cmEditComOrderServerTsjrpcUnanchor = {
  unsetAnchor: modifyOrd(
    ModifyOrdParent.Self,
    AccessRightRule.CmComOrder,
    async (ord, getCmComOrd, { kind }, { auth }, com) => {
      await throwIfNoUserAccessRight(auth, AccessRightRule.CmComOrderEssence, CRUDOperation.U);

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
    },
  ),
} satisfies ServerTsjrpcSatisfy<CmEditComOrderTsjrpcModel>;
