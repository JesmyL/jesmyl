import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { backLocaleError } from 'back/locales/back';
import {
  CmComLinei,
  CmComNewlinerRepeati,
  CmComNewlinerStrConfig,
  CmComNewlinerWordi,
  CmComNewlinerWordiNewLine,
  CmComNewlinerWordiNotNewLine,
  CmComNewlinerWordiZero,
  CmComOrderWid,
  CmComWid,
} from 'shared/api';
import { CmEditComTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com.tsjrpc.model';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { Bool } from 'shared/enums';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { TextCase } from 'shared/model/common';
import { absoluteNumber, multipliedNumber, nagativeNumber } from 'shared/utils';
import { checkIsNotNil } from 'shared/utils/checkIs';
import {
  cmComNewlinerLineConfigToSet,
  cmComNewlinerLineSetToNewlinerConfig,
  takeCmComNewlinerLineFullConfig,
  takeCmComNewlinerRepeatFullConfig,
} from 'shared/utils/cm/com/newliner';
import { takeCmComNewlinerLineSets } from 'shared/utils/cm/com/takeCmComNewlinerLineSets.utils';
import { arrayByLength, forEachObjectEntries, objectLength } from 'shared/utils/object.utils';
import { removeEmptyRightValues } from 'shared/utils/removeEmptyRightValues';
import { modifyCom } from './lib/modifiers';
import { makePerComFeedbackLabeler } from './lib/perComFeedbackLabel.utils';

type Sets = ReturnType<CmComOrder['makeNewlinerSets']>;

export const cmEditComServerTsjrpcNewlines = () =>
  ({
    switchNLWord_v1: updateNewlinerLineSet(({ repeati, wordi }, itRepeati, set, getSets) => {
      if (itRepeati !== repeati) return;

      updateSetByHoldSet(getSets, set, wordi, repeati);

      if (set.has(wordi) || set.has(nagativeNumber(wordi))) {
        set.delete(wordi);
        set.delete(nagativeNumber(wordi));
      } else set.add(absoluteNumber(wordi));
    }),

    switchNLBr_v1: updateNewlinerLineSet(({ repeati, wordi }, itRepeati, set, getSets) => {
      if (itRepeati !== repeati) return;

      if (updateSetByHoldSet(getSets, set, wordi, repeati)) {
        let del, add;

        if (set.has(wordi)) {
          del = wordi;
          add = nagativeNumber(wordi);
        } else if (set.has(nagativeNumber(wordi))) {
          del = nagativeNumber(wordi);
          add = wordi;
        } else add = multipliedNumber(absoluteNumber(wordi), !repeati ? -1 : 1);

        if (checkIsNotNil(add)) set.add(add);
        if (checkIsNotNil(del)) set.delete(del);
        if (!repeati) set.delete(CmComNewlinerWordiNotNewLine);
      }

      set.delete(CmComNewlinerWordiZero);
    }),

    removeNL_v1: updateNewlinerLineSet(({ repeati }, itRepeati, set) => {
      if (repeati != null && itRepeati !== repeati) return;
      set.clear();
    }),

    copyNL: modifyCom(AccessRightRule.CmComBroadcast, (com, { fromSpacei, toSpacei }) => {
      const fromSpace = com.nl?.[fromSpacei];
      if (!fromSpace) return null;

      const toSpace = com.nl?.[toSpacei];
      const missingOrdws: CmComOrderWid[] = [];

      forEachObjectEntries(fromSpace, ordw => {
        const ordwNumber = +ordw as CmComOrderWid;
        if (toSpace?.[ordwNumber] == null) missingOrdws.push(ordwNumber);
      });

      if (!missingOrdws.length) return null;

      const nl = (com.nl ??= []);
      const nextSpace = (nl[toSpacei] ??= {});

      for (const ordw of missingOrdws) nextSpace[ordw] = fromSpace[ordw];

      return retLabel(com.w);
    }),
  }) satisfies ServerTsjrpcSatisfy<CmEditComTsjrpcModel>;

////////////////////////////////////////////////////////
////////////////////////////////////////////////////////
////////////////////////////////////////////////////////
////////////////////////////////////////////////////////

const takeFeedbackLabel = makePerComFeedbackLabeler();

const retLabel = (comw: CmComWid) => takeFeedbackLabel(comw, () => backLocaleError(BackLocaleKey.CmComSlidesChanged));

const updateSetByHoldSet = (
  getSets: () => Sets | nil,
  set: Set<CmComNewlinerWordi>,
  wordi: CmComNewlinerWordi,
  repeati: CmComNewlinerRepeati,
) => {
  let isNotFixed = true;

  const sets = getSets();
  if (sets) {
    const { holdSet, firstSet } = sets;

    if (!firstSet && !repeati) return isNotFixed;

    if (set.size) {
      if (wordi === CmComNewlinerWordiNotNewLine) {
        if (holdSet.has(CmComNewlinerWordiNewLine) && set.has(CmComNewlinerWordiNotNewLine)) {
          set.delete(CmComNewlinerWordiNotNewLine);
          set.add(CmComNewlinerWordiNewLine);

          isNotFixed = false;
        } else if (!holdSet.has(CmComNewlinerWordiNewLine) && set.has(CmComNewlinerWordiNewLine)) {
          set.delete(CmComNewlinerWordiNewLine);
          set.delete(CmComNewlinerWordiNotNewLine);

          isNotFixed = false;
        }
      }
    } else if (holdSet.size) {
      holdSet.forEach(num => set.add(num));

      if (wordi === CmComNewlinerWordiNotNewLine) {
        if (holdSet.has(CmComNewlinerWordiNewLine)) {
          set.add(CmComNewlinerWordiNotNewLine);
          set.delete(CmComNewlinerWordiNewLine);
        } else {
          set.add(CmComNewlinerWordiNewLine);
          set.delete(CmComNewlinerWordiNotNewLine);
        }

        isNotFixed = false;
      } else {
        if (holdSet.has(wordi)) {
          set.add(wordi);

          if (holdSet.has(CmComNewlinerWordiNewLine)) set.add(CmComNewlinerWordiNewLine);
          else set.add(CmComNewlinerWordiNotNewLine);
        }
      }
    }
  }

  return isNotFixed;
};

const updateNewlinerLineSet = <
  Props extends {
    comw: CmComWid;
    linei: CmComLinei;
    ordw: CmComOrderWid;
    repeati: CmComNewlinerRepeati | nil;
    spacei: number;
  },
>(
  updater: (
    props: Props,
    currentRepeati: CmComNewlinerRepeati,
    set: Set<CmComNewlinerWordi>,
    getSets: () => Sets | nil,
  ) => void,
) =>
  modifyCom<Props>(AccessRightRule.CmComBroadcast, (com, props) => {
    const { linei, ordw, repeati } = props;

    const wholeNLConfig = (com.nl?.[props.spacei] ?? com.nl?.[0])?.[ordw];
    const lineConfigList = takeCmComNewlinerLineFullConfig(wholeNLConfig);
    const repeatConfigList = takeCmComNewlinerRepeatFullConfig(wholeNLConfig, linei);

    const expandCom = new CmCom(com, null, null, Bool.False);
    const expandLines = expandCom.makeExpandLines(TextCase.AsIs);
    const setsByLine = takeCmComNewlinerLineSets(
      expandCom,
      [props.spacei, 0],
      expandLines,
      expandCom.makeExpandLines(undefined),
    );
    const setsByRepeat = new Map<number, Sets | nil>();

    expandLines.forEach(slide => {
      if (slide.ord.wid !== ordw || slide.linei !== linei || setsByRepeat.has(slide.repeati)) return;
      setsByRepeat.set(slide.repeati, setsByLine.get(slide) ?? null);
    });

    arrayByLength(Math.max(repeatConfigList.length, (repeati || 0) + 1), itRepeati => {
      const set = cmComNewlinerLineConfigToSet(wholeNLConfig, linei, itRepeati as CmComNewlinerRepeati);
      updater(props, itRepeati as CmComNewlinerRepeati, set, () => setsByRepeat.get(itRepeati) ?? null);

      repeatConfigList[itRepeati] = cmComNewlinerLineSetToNewlinerConfig(set);
    });

    removeEmptyRightValues(repeatConfigList, null, it => it || '');

    lineConfigList[linei] = repeatConfigList.join('/') as CmComNewlinerStrConfig.line;
    removeEmptyRightValues(lineConfigList, null, it => it || '');

    const repeatConfig = lineConfigList.join(' ') as CmComNewlinerStrConfig.whole;

    com.nl ??= [];
    const nlSpace = com.nl[props.spacei] ?? {};
    if (repeatConfig) nlSpace[ordw] = repeatConfig;
    else delete nlSpace[ordw];

    if (objectLength(nlSpace)) com.nl[props.spacei] = nlSpace;
    else {
      delete com.nl[props.spacei];
      if (!com.nl.some(checkIsNotNil)) com.nl = [];
    }

    return retLabel(com.w);
  });
