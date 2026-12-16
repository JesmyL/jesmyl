import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { backLocaleError } from 'back/locales/back';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { CmEditComOrderTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-order.tsjrpc.model';
import { checkIsNil, checkIsNotNil } from 'shared/utils/checkIs';
import { cmComOrderCheckIsAnchorReplica } from 'shared/utils/cm/com/cmComOrderCheckIsAnchorReplica.utils';
import { comBlockKinds } from 'shared/values/cm/block-kinds/BlockKind';
import { deleteAnchorIdenticalValues } from './anchor.utils';
import { modifyOrd, ModifyOrdParent } from './utils';

export const cmEditComOrderServerTsjrpcAnchor = {
  setAnchor: modifyOrd(
    ModifyOrdParent.Self,
    AccessRightRule.CmComOrder,
    async (ord, _, { targetOrdw }, { auth }, com, ___, getCmComOrds) => {
      await throwIfNoUserAccessRight(auth, AccessRightRule.CmComOrderEssence, CRUDOperation.U);

      const ords = com.o ?? [];
      const target = ords.find(targetOrd => targetOrd.w === targetOrdw);

      if (checkIsNil(target)) throw backLocaleError(BackLocaleKey.CmComOrderTargetNotFound);
      if (target.w === ord.w) throw backLocaleError(BackLocaleKey.CmComOrderAnchorSelf);
      if (checkIsNotNil(ord.a)) throw backLocaleError(BackLocaleKey.CmComOrderAnchorSourceIsAnchor);
      if (cmComOrderCheckIsAnchorReplica(ords, ord))
        throw backLocaleError(BackLocaleKey.CmComOrderAnchorSourceIsReplica);
      if (checkIsNotNil(target.a)) throw backLocaleError(BackLocaleKey.CmComOrderAnchorTargetIsAnchor);
      if (comBlockKinds.kinds.find(kindBlock => kindBlock.key === target.k)?.isInherit)
        throw backLocaleError(BackLocaleKey.CmComOrderAnchorTargetIsContinuation);
      if (checkIsNil(ord.t)) throw backLocaleError(BackLocaleKey.CmComOrderAnchorSourceNoText);
      if (target.t !== ord.t) throw backLocaleError(BackLocaleKey.CmComOrderAnchorTextMismatch);
      if (ords.indexOf(target) >= ords.indexOf(ord)) throw backLocaleError(BackLocaleKey.CmComOrderTargetAboveAnchor);

      const cmTarget = getCmComOrds().find(targetOrd => targetOrd.wid === targetOrdw);

      if (checkIsNil(cmTarget)) throw backLocaleError(BackLocaleKey.CmComOrderTargetNotFound);

      deleteAnchorIdenticalValues(ord, target);
      ord.a = targetOrdw;

      return backLocaleError(BackLocaleKey.CmComOrdRefSet, { b: cmTarget.me.header() });
    },
  ),
} satisfies ServerTsjrpcSatisfy<CmEditComOrderTsjrpcModel>;
