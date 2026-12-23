import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { backLocaleError } from 'back/locales/back';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { CmEditComOrderTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-order.tsjrpc.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { clearEmptyPositionsPack, copyPositions } from './positions.utils';
import { modifyOrd, ModifyOrdParent } from './utils';

export const cmEditComOrderServerTsjrpcPositions = {
  copyOwnApplikatura: modifyOrd(ModifyOrdParent.Self, AccessRightRule.CmComApplicatura, (_, getCmComOrd) => {
    const cmOrd = getCmComOrd();
    const inhi = cmOrd.me.anchorInheritIndex;
    if (cmOrd.me.isAnchor || cmOrd.me.isAnchorInheritPlus) {
      const ownTop = cmOrd.me.source?.top;
      if (!ownTop) throw backLocaleError(BackLocaleKey.CmComOrderContinuationNotFound);

      ownTop.p = copyPositions(cmOrd.positions) ?? [];
    } else if (cmOrd.me.isAnchorInherit && checkIsNotNil(inhi)) {
      const leadTop = cmOrd.me.leadOrd?.me.source?.top;
      if (!leadTop) throw backLocaleError(BackLocaleKey.CmComOrderContinuationNotFound);

      const pack = (leadTop._p ??= []);
      pack[inhi] = copyPositions(cmOrd.positions) ?? [];
      clearEmptyPositionsPack(leadTop, true);
    } else throw backLocaleError(BackLocaleKey.CmComOrderContinuationNotFound);

    return null;
  }),

  removeOwnApplikatura: modifyOrd(ModifyOrdParent.Self, AccessRightRule.CmComApplicatura, (_, getCmComOrd) => {
    const cmOrd = getCmComOrd();
    const inhi = cmOrd.me.anchorInheritIndex;
    if (cmOrd.me.isAnchor || cmOrd.me.isAnchorInheritPlus) {
      const ownTop = cmOrd.me.source?.top;
      if (!ownTop) throw backLocaleError(BackLocaleKey.CmComOrderContinuationNotFound);

      delete ownTop.p;
    } else if (cmOrd.me.isAnchorInherit && checkIsNotNil(inhi)) {
      const leadTop = cmOrd.me.leadOrd?.me.source?.top;
      if (!leadTop) throw backLocaleError(BackLocaleKey.CmComOrderContinuationNotFound);

      if (checkIsNotNil(leadTop._p)) {
        leadTop._p[inhi] = null;
        clearEmptyPositionsPack(leadTop);
      }
    } else throw backLocaleError(BackLocaleKey.CmComOrderContinuationNotFound);

    return null;
  }),
} satisfies ServerTsjrpcSatisfy<CmEditComOrderTsjrpcModel>;
