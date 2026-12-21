import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { backLocaleError } from 'back/locales/back';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { CmComTextSquareBracketsMode, OrderRepeats, SpecialOrderRepeats } from 'shared/api';
import { CmEditComOrderTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-order.tsjrpc.model';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { extractNumber } from 'shared/utils';
import { checkIsNil, checkIsNotNil, checkIsNotObject, checkIsObject } from 'shared/utils/checkIs';
import { checkIsEq } from 'shared/utils/checkIsEq';
import { comNbspReg } from 'shared/utils/cm/com/const';
import { cmComOrderMakeRegions } from 'shared/utils/cm/makeRegions';
import { cmComOrderMakeRepeatedText } from 'shared/utils/cm/makeRepeatedText';
import { takeCmComOrderRepeatPortalKeyLetter } from 'shared/utils/cm/repeat-keys';
import { forEachObjectEntries, objectKeys, objectLength } from 'shared/utils/object.utils';
import { modifyCom } from '../edit-com.tsjrpc.base';
import { clearNullableOrderInheritValues, modifyOrd, ModifyOrdParent } from './utils';

export const cmEditComOrderServerTsjrpcRepeats = {
  clearOwnRepeats: modifyOrd(
    ModifyOrdParent.LeadOrSelf,
    AccessRightRule.CmComRepeats,
    (ord, getCmComOrd, _, __, com) => {
      const removeAllJoinRepeats = (ordRepeats: OrderRepeats | nil) => {
        if (checkIsNotObject(ordRepeats)) return;

        objectKeys(ordRepeats).forEach(repeatKey => {
          const letter = takeCmComOrderRepeatPortalKeyLetter(repeatKey);

          if (!letter) return;

          const deleteKeysWithLetter = (reps: SpecialOrderRepeats | nil) => {
            if (checkIsNotObject(reps)) return;

            objectKeys(reps).forEach(key => {
              if (takeCmComOrderRepeatPortalKeyLetter(key) === letter) delete reps[key];
            });
          };

          com.o?.forEach(ord => {
            if (checkIsObject(ord.r)) {
              deleteKeysWithLetter(ord.r);

              if (!objectLength(ord.r)) delete ord.r;
            }

            if (ord._r) {
              const inheritRepeats = ord._r;
              ord._r.forEach((inheritReps, inheritRepsi) => {
                if (checkIsNotObject(inheritReps)) return;

                deleteKeysWithLetter(inheritReps);

                if (!objectLength(inheritReps)) {
                  delete inheritRepeats[inheritRepsi];
                }
              });

              while (objectLength(ord._r) && ord._r[objectLength(ord._r) - 1] == null) {
                ord._r.pop();
              }

              if (!objectLength(ord._r)) delete ord._r;
            }
          });
        });
      };

      const inhi = getCmComOrd().me.anchorInheritIndex;

      if (checkIsNil(inhi)) {
        removeAllJoinRepeats(ord.r);
        clearNullableOrderInheritValues(ord, '_r');

        delete ord.r;
      } else if (checkIsNotNil(ord._r?.[inhi])) {
        removeAllJoinRepeats(ord._r[inhi]);

        if (ord._r) {
          delete ord._r[inhi];

          clearNullableOrderInheritValues(ord, '_r');
        }
      }

      return backLocaleError(BackLocaleKey.CmComOrdRepeatsReset, { b: getCmComOrd().me.header() });
    },
    true,
  ),

  setRepeats_v1: modifyCom(
    AccessRightRule.CmComRepeats,
    (icom, { upd }) => {
      const com = new CmCom(icom, null, null, Bool.False);
      const ords = com.setOrders();
      const titles: string[] = [];
      const wasTitles: string[] = [];
      const newTitles: string[] = [];

      if (ords)
        forEachObjectEntries(upd, (ordwStr, value) => {
          const ordw = extractNumber(ordwStr);
          const comOrd = ords.find(ord => ord.wid === ordw);
          const inhi = comOrd?.me.anchorInheritIndex;
          const isAnchorInherit = !!comOrd?.me.isAnchorInherit;
          const ord =
            comOrd == null
              ? null
              : isAnchorInherit
                ? (comOrd.me.leadOrd?.me.source?.top ?? comOrd.me.source?.top)
                : (comOrd.me.source?.top ?? comOrd.me.leadOrd?.me.source?.top);

          if (!comOrd || !ord) throw backLocaleError(BackLocaleKey.CmComOrderBlockNotFound);

          const prevValue = isAnchorInherit && checkIsNotNil(inhi) ? ord._r?.[inhi] : ord.r;
          const ordText = comOrd.text;

          const makeTitle = (value: OrderRepeats | nil) => {
            const regions = cmComOrderMakeRegions(comOrd, ordText, value, ords);

            return ordText
              ? cmComOrderMakeRepeatedText(comOrd.transformedText(CmComTextSquareBracketsMode.AsIs), regions).replace(
                  comNbspReg,
                  ' ',
                )
              : comOrd.me.header({ repeats: comOrd.repeatsTitle });
          };

          let isDel = false;
          let newValueHolder;

          if (comOrd.me.isAnchorInherit) isDel = checkIsEq(value, comOrd.getWatchValue('r'));
          else if (comOrd.isAnchor) isDel = checkIsEq(value, comOrd.me.targetOrd?.repeats);
          else isDel = !value;

          if (value === 1) value = 0;

          if (isAnchorInherit && checkIsNotNil(inhi)) {
            ord._r ??= [];

            if (isDel) delete ord._r[inhi];
            else ord._r[inhi] = value;

            clearNullableOrderInheritValues(ord, '_r');

            newValueHolder = { v: ord._r[inhi] };
          } else if (isDel) delete ord.r;
          else ord.r = value;

          newValueHolder ??= { v: ord.r };

          const header = comOrd.me.header();

          titles.push(header);
          wasTitles.push(`${header}:\n${makeTitle(prevValue)}`);
          newTitles.push(`${header}:\n${makeTitle(newValueHolder.v)}`);
        });

      return {
        description: backLocaleError(BackLocaleKey.CmComOrdRepeatsChanged, {
          n: titles.length,
          l: titles.join(', '),
        }),
        was: wasTitles.join('\n\n'),
        new: newTitles.join('\n\n'),
      };
    },
    true,
  ),

  removeRepeats: modifyOrd(ModifyOrdParent.Self, AccessRightRule.CmComRepeats, (ord, getCmComOrd) => {
    const comOrd = getCmComOrd();
    const inhi = comOrd.me.anchorInheritIndex;

    // у ссылочных блоков явный 0 вместо удаления: блок перестаёт зеркалить повторы цели/якоря и показывает «без повторов»
    if (comOrd.me.isAnchorInherit && checkIsNotNil(inhi)) {
      const leadTop = comOrd.me.leadOrd?.me.source?.top;

      if (leadTop) {
        leadTop._r ??= [];
        leadTop._r[inhi] = 0;
      }
    } else if (comOrd.isAnchor) {
      ord.r = 0;
    } else {
      delete ord.r;
    }

    return backLocaleError(BackLocaleKey.CmComOrdRepeatsRemoved, { b: comOrd.me.header() });
  }),
} satisfies ServerTsjrpcSatisfy<CmEditComOrderTsjrpcModel>;
