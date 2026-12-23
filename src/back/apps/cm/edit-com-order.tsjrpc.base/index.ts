import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { backLocaleError } from 'back/locales/back';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { TsjrpcBaseServer } from 'back/tsjrpc.base.server';
import { makeRegExp } from 'regexpert';
import { CmEditComOrderTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-order.tsjrpc.model';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { checkIsNowInCurrentDay } from 'shared/const/ms';
import { checkIsNil, checkIsNotNil } from 'shared/utils/checkIs';
import { objectLength } from 'shared/utils/object.utils';
import { removeEmptyRightValues } from 'shared/utils/removeEmptyRightValues';
import { updateCmComOrderModulationValue, updateCmComOrderTonTypeSwitcherValue } from '../utils';
import { cmEditComOrderServerTsjrpcAnchor } from './anchor';
import { cmEditComOrderServerTsjrpcOutside } from './outside';
import { cmEditComOrderServerTsjrpcPositions } from './positions';
import { cmEditComOrderServerTsjrpcRepeats } from './repeats';
import { cmEditComOrderServerTsjrpcUnanchor } from './unanchor';
import { modifyOrd, ModifyOrdParent } from './utils';

export const cmEditComOrderServerTsjrpcBase =
  new (class CmEditComOrder extends TsjrpcBaseServer<CmEditComOrderTsjrpcModel> {
    constructor() {
      super({
        scope: 'CmEditComOrder',
        methods: {
          ...cmEditComOrderServerTsjrpcRepeats,
          ...cmEditComOrderServerTsjrpcOutside,
          ...cmEditComOrderServerTsjrpcUnanchor,
          ...cmEditComOrderServerTsjrpcAnchor,
          ...cmEditComOrderServerTsjrpcPositions,

          setKind: modifyOrd(
            ModifyOrdParent.Self,
            AccessRightRule.CmComOrder,
            (ord, getCmComOrd, { kind, newTypeTitle }) => {
              if (kind == null) throw backLocaleError(BackLocaleKey.CmComOrderUnknownKind);

              ord.k = kind;

              return backLocaleError(BackLocaleKey.CmComOrdKindSet, {
                b: makeOrdTitle(getCmComOrd),
                v: newTypeTitle,
              });
            },
          ),

          bindChordBlock: modifyOrd(
            ModifyOrdParent.Self,
            AccessRightRule.CmComOrder,
            (ord, getCmComOrd, { chordi }) => {
              ord.c = chordi;

              return backLocaleError(
                getCmComOrd().isAnchor ? BackLocaleKey.CmComOrdRefChordAttached : BackLocaleKey.CmComOrdChordAttached,
                { b: makeOrdTitle(getCmComOrd), i: chordi + 1 },
              );
            },
          ),

          toggleVisibility: modifyOrd(
            ModifyOrdParent.Self,
            [AccessRightRule.CmComOrder, CRUDOperation.D],
            (ord, getCmComOrd) => {
              const isVisible = getCmComOrd().isVisible;
              const targetOrd = getCmComOrd().me.targetOrd;

              if (!targetOrd) ord.v = undefined;

              if (isVisible === getCmComOrd().isVisible) {
                if (targetOrd) ord.v = targetOrd.isVisible ? (isVisible ? 0 : undefined) : isVisible ? undefined : 1;
                else ord.v = +!isVisible;
              }

              if (checkIsNil(ord.v)) delete ord.v;

              return backLocaleError(ord.v ? BackLocaleKey.CmComOrdMadeVisible : BackLocaleKey.CmComOrdMadeInvisible, {
                b: makeOrdTitle(getCmComOrd),
              });
            },
          ),

          toggleAnchorInhVis: modifyOrd(ModifyOrdParent.Lead, AccessRightRule.CmComOrder, (leadOrd, getCmComOrd) => {
            const cmOrd = getCmComOrd();
            const inhi = cmOrd.me.anchorInheritIndex;

            if (!cmOrd.me.isAnchorInherit || checkIsNil(inhi) || checkIsNil(cmOrd.me.leadOrd))
              throw backLocaleError(BackLocaleKey.CmComOrderContinuationNotFound);

            const isVisible = cmOrd.isVisible;
            leadOrd._v ??= [];
            leadOrd._v[inhi] = undefined;

            if (isVisible === getCmComOrd().isVisible) {
              leadOrd._v[inhi] = isVisible ? 0 : 1;
              if (isVisible === getCmComOrd().isVisible) delete leadOrd._v[inhi];
            }

            if (removeEmptyRightValues(leadOrd._v, (it, size) => checkIsNil(it) || !size)) delete leadOrd._v;

            return backLocaleError(
              checkIsNil(leadOrd._v?.[inhi])
                ? BackLocaleKey.CmComOrdRefPartMadeVisible
                : BackLocaleKey.CmComOrdRefPartMadeInvisible,
              { b: cmOrd.me.leadOrd.me.header() },
            );
          }),

          remove: modifyOrd(
            ModifyOrdParent.Self,
            AccessRightRule.CmComOrder,
            async (ord, getCmComOrd, { ordw }, { auth }, com) => {
              if (
                !checkIsNowInCurrentDay(ord.cre ?? com.w) &&
                (await throwIfNoUserAccessRight(auth, AccessRightRule.CmComOrder, CRUDOperation.D))
              )
                throw '';

              const description = backLocaleError(
                getCmComOrd().isAnchor ? BackLocaleKey.CmComOrdRefRemoved : BackLocaleKey.CmComOrdRemoved,
                { b: makeOrdTitle(getCmComOrd) },
              );

              com.o ??= [];
              com.o = com.o.filter(ord => ord.w !== ordw && ord.a !== ordw);

              return description;
            },
          ),

          setTexti: modifyOrd(ModifyOrdParent.Self, AccessRightRule.CmComOrder, (ord, getCmComOrd, { texti }) => {
            ord.t = texti;

            return backLocaleError(BackLocaleKey.CmComOrdTextAttached, {
              b: makeOrdTitle(getCmComOrd),
              i: texti + 1,
            });
          }),

          toggleVisibilityInMiniMode: modifyOrd(
            ModifyOrdParent.Self,
            AccessRightRule.CmComOrder,
            (ord, getCmComOrd) => {
              ord.o = ord.o ? undefined : 1;

              return backLocaleError(BackLocaleKey.CmComOrdMiniLinkVisible, {
                b: makeOrdTitle(getCmComOrd),
                v: !!ord.o,
              });
            },
          ),

          toggleTitleVisibility: modifyOrd(ModifyOrdParent.Self, AccessRightRule.CmComOrder, (ord, getCmComOrd) => {
            ord.e = ord.e ? undefined : 1;

            return backLocaleError(BackLocaleKey.CmComOrdTitleVisible, {
              b: makeOrdTitle(getCmComOrd),
              v: !!ord.e,
            });
          }),

          setPositionsLine: modifyOrd(
            ModifyOrdParent.WatchOrSelf,
            AccessRightRule.CmComApplicatura,
            (ord, getCmComOrd, { linei, line, lineChangesText }) => {
              const cmOrd = getCmComOrd();
              const inhi = cmOrd.me.anchorInheritIndex;
              const sortedLine = Array.from(new Set(line)).sort((a, b) => a - b);

              if (cmOrd.me.isAnchorInherit && checkIsNotNil(inhi)) {
                const leadTop = getCmComOrd().me.leadOrd?.me.source?.top;
                if (!leadTop) throw backLocaleError(BackLocaleKey.CmComOrderContinuationNotFound);

                const pack = (leadTop._p ??= []);
                const ownLine = (pack[inhi] ??= []);
                ownLine[linei] = sortedLine;
              } else {
                ord.p ??= [];
                ord.p[linei] = sortedLine;
              }

              return backLocaleError(BackLocaleKey.CmComOrdApplikaturaChanged, {
                b: makeOrdTitle(getCmComOrd),
                i: linei + 1,
                v: lineChangesText,
              });
            },
          ),

          trimOverPositions: modifyOrd(
            ModifyOrdParent.Self,
            AccessRightRule.CmComApplicatura,
            (ord, getCmComOrd, _, __, com) => {
              if (checkIsNil(com.t)) throw backLocaleError(BackLocaleKey.CmComNoTexts);

              const cmOrd = getCmComOrd();
              const inhi = cmOrd.me.anchorInheritIndex;
              const positions =
                cmOrd.me.isAnchorInherit && checkIsNotNil(inhi) ? cmOrd.me.leadOrd?.me.source?.top._p?.[inhi] : ord.p;

              if (checkIsNil(ord.t) || !com.t[ord.t]) throw backLocaleError(BackLocaleKey.CmComTextMissing);
              if (checkIsNil(positions)) return null;

              const textLinesCount = objectLength(com.t[ord.t].split(makeRegExp('/\n/')));
              if (textLinesCount < objectLength(positions)) positions.length = textLinesCount;

              return backLocaleError(BackLocaleKey.CmComOrdApplikaturaTrimmed, {
                b: makeOrdTitle(getCmComOrd),
              });
            },
          ),

          setModulationValue: modifyOrd(
            ModifyOrdParent.Self,
            AccessRightRule.CmComOrder,
            (ord, getCmComOrd, { value }) => {
              updateCmComOrderModulationValue(ord, value);

              return backLocaleError(BackLocaleKey.CmComOrdModulationSet, {
                b: makeOrdTitle(getCmComOrd),
                v: value,
              });
            },
          ),

          isBmSwitch: modifyOrd(ModifyOrdParent.Self, AccessRightRule.CmComOrder, (ord, getCmComOrd) => {
            const isAdd = updateCmComOrderTonTypeSwitcherValue(ord);

            return backLocaleError(isAdd ? BackLocaleKey.CmComOrdTonSet : BackLocaleKey.CmComOrdTonRemoved, {
              b: makeOrdTitle(getCmComOrd),
            });
          }),
        },
      });
    }
  })();

const makeOrdTitle = (getCmComOrd: () => CmComOrder) => getCmComOrd().me.header();
