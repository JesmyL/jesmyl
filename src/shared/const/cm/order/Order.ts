import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { CmComOrderWidClass } from '#shared/model/cm/order/OrderWid';
import { CmComOrderEditableRegion, ICmComOrderExportableMe } from '#shared/model/cm/order/regions';
import { makeRegExp } from 'regexpert';
import {
  CmComLineText,
  CmComLinei,
  CmComNewlinerRepeati,
  CmComTextSquareBracketsMode,
  InheritancableOrder,
  OrderRepeats,
  SpecialOrderRepeats,
} from 'shared/api';
import { defaultTextCase } from 'shared/const/textCase';
import type { CmBroadcastSlideLine } from 'shared/model/cm/broadcast';
import { TextCase } from 'shared/model/common';
import { checkIsNil, checkIsNotNil, checkIsNumber, checkIsObject } from 'shared/utils/checkIs';
import { makeCmComClearLineText } from 'shared/utils/cm/com/const';
import { cmComNewlinerLineConfigToSet } from 'shared/utils/cm/com/newliner';
import { cmComOrderMakeRegions } from 'shared/utils/cm/makeRegions';
import { cmComOrderMakeRepeatedText } from 'shared/utils/cm/makeRepeatedText';
import {
  cmComOrderCheckRepeatKeyIsFlag,
  cmComOrderCheckRepeatKeyIsPortal,
  cmComOrderCheckRepeatKeyIsPortalStart,
  cmComOrderMakeRepeatInnerDiapasonKey,
  cmComOrderMakeRepeatInnerEndKey,
  cmComOrderMakeRepeatInnerStartKey,
  cmComOrderMakeRepeatPortalKey,
  cmComOrderRepeatFlagKey,
  takeCmComOrderRepeatPortalKeyLetter,
} from 'shared/utils/cm/repeat-keys';
import { cmTransformToReadableText } from 'shared/utils/cm/transformToReadableText';
import { takeReplaceInTextExtraChars } from 'shared/utils/cm/replaceInText.utils';
import { objectLength } from 'shared/utils/object.utils';
import { CmCom } from '../Com';

export class CmComOrder extends CmComOrderWidClass<CmComOrder> {
  protected _regions?: CmComOrderEditableRegion<CmComOrder>[];
  com: CmCom;
  element?: HTMLDivElement;

  constructor(me: ICmComOrderExportableMe<CmComOrder>, com: CmCom) {
    super(me);
    this.com = com;
  }

  get isMin() {
    return this.me.min;
  }

  get isBemoledSwitch() {
    return !this.me.isAnchorInherit && (this.modificateds ?? 0) !== this.modulation;
  }

  get isModificated() {
    return !(!this.modificateds || this.me.isAnchorInherit || this.me.isAnchorInheritPlus);
  }

  get modulation() {
    return (this.modificateds && Math.trunc(this.modificateds)) ?? 0;
  }

  get modificateds() {
    return this.com.intp?.o?.[this.wid]?.md ?? this.me.source?.top.md;
  }

  get isAnchor() {
    return this.top.a != null;
  }

  get anchor() {
    return this.top.a;
  }

  get isOpened() {
    return this.top.o;
  }

  get chordsi() {
    return this.top.c ?? this.me.watchOrd?.top.c;
  }

  get texti() {
    return this.top.t;
  }

  get isAnyInherited() {
    return this.me.isInherit || this.me.isAnchorInherit || this.me.isAnchorInheritPlus;
  }

  get positions(): (number[] | nil)[] | nil {
    if (this.me.isAnchorInheritPlus) return this.me.source?.top.p ?? null;

    const leadOrd = this.me.leadOrd;
    const inhi = this.me.anchorInheritIndex;

    if (this.me.isAnchorInherit && checkIsNotNil(leadOrd) && checkIsNotNil(inhi)) {
      const ownPositions = leadOrd.me.source?.top._p?.[inhi];

      if (checkIsNotNil(ownPositions)) return ownPositions;
    }

    if (this.me.isAnchor) return this.me.source?.top.p ?? this.me.targetOrd?.me.source?.top.p ?? null;

    return this.me.watchOrd?.me.source?.top.p ?? this.me.source?.top.p ?? this.me.targetOrd?.me.source?.top.p;
  }

  get kind() {
    return this.top.k;
  }

  get text() {
    return (this.texti != null && this.com.texts && this.com.texts[this.texti]) || '';
  }

  get chords() {
    return (this.chordsi != null && this.com.chords?.[this.chordsi]) || '';
  }

  get isVisible(): boolean {
    const v =
      this.com.intp?.o?.[this.wid]?.v ??
      (this.me.isAnchorInherit ? null : (this.me.source?.top.v ?? this.top.v)) ??
      this.getLeadInheritance('v') ??
      this.getWatchInheritance('v') ??
      this.me.targetOrd?.top.v;

    if (!checkIsNil(v)) return v !== 0;

    return !(this.me.leadOrd && !this.me.leadOrd.isVisible);
  }

  private _isDisplayNone: boolean | nil;
  get isDisplayNone() {
    return (this._isDisplayNone ??=
      //
      !(this.isVisible || !this.regions?.some(r => checkIsNil(r.startLinei) && checkIsNil(r.startWordi))));
  }

  get isHeaderNoneForce() {
    return this.me.kind?.isHeaderNoneForce;
  }

  get repeatsTitle(): string {
    const repeats = this.repeats;

    if (!repeats) return '';
    if (checkIsNumber(repeats)) return repeats < 2 ? '' : repeats + '';
    if (repeats['.']) return repeats['.'] < 2 ? '' : repeats['.'] + '';
    const lastLineIndex = this.text.split(makeRegExp('/\\n/')).length - 1;
    const region = this.regions?.find(({ startLinei, finLinei }) => startLinei === 0 && finLinei === lastLineIndex);

    return region ? region.count + '' : '';
  }

  private _re: OrderRepeats | nil;
  get repeats(): OrderRepeats | nil {
    let repeatsResult = this._re;
    if (repeatsResult !== undefined) return repeatsResult;

    if (this.me.isAnchorInherit) {
      repeatsResult = this.getLeadInheritance('r') ?? this.getWatchValue('r') ?? 0;
    } else if (this.me && this.me.source && this.me.source.top.r != null) {
      repeatsResult = this.me.source.top.r;
    } else {
      const repeats = this.me?.targetOrd?.me.source?.top.r ?? this.getWatchInheritance('r') ?? this.top.r;

      if (checkIsNumber(repeats)) repeatsResult = repeats;
      else if (repeats == null) repeatsResult = 0;
      else {
        const reg = makeRegExp('/[a-z]/i', 0);
        repeatsResult = {};

        for (const key in repeats) if (!reg.exec(key)) repeatsResult[key as '.'] = repeats[key as '.'];
      }
    }

    if (checkIsObject(repeatsResult))
      if (!objectLength(repeatsResult)) repeatsResult = 0;
      else {
        const { '.': dotNum, ...reWODot } = repeatsResult;
        if (!objectLength(reWODot)) repeatsResult = dotNum;
      }

    return (this._re = repeatsResult);
  }

  get regions(): CmComOrderEditableRegion<CmComOrder>[] | und {
    return (this._regions ??= this.setRegions());
  }

  isCanShowChordsInText = (chordVisibleVariant: ChordVisibleVariant) => {
    return !!(
      (!this.chordsi || this.chordsi > -1) &&
      (chordVisibleVariant === 2 || (chordVisibleVariant === 1 && this.isMin))
    );
  };

  isInSolidLineWithInvisibles = () => this.isAnyInherited && this.isHeaderNoneForce;

  isDayFromCreate = () => this.com.isDayFromCreate(this.top.cre);

  getWatchValue = <Key extends keyof Required<InheritancableOrder>>(key: Key) => {
    return (this.me.isAnchorInherit ? this.me.watchOrd?.top[key] : null) as InheritancableOrder[Key] | nil;
  };

  getWatchInheritance = <Key extends keyof Required<InheritancableOrder>>(key: Key) => {
    return (
      this.me.isAnchorInherit
        ? (this.me.watchOrd?.me.source?.top[`_${key}`]?.[this.me.anchorInheritIndex || 0] ?? this.me.watchOrd?.top[key])
        : null
    ) as InheritancableOrder[Key] | nil;
  };

  getLeadInheritance = <Key extends keyof InheritancableOrder>(key: Key) => {
    return (
      this.me.isAnchorInherit ? this.me.leadOrd?.me.source?.top[`_${key}`]?.[this.me.anchorInheritIndex || 0] : null
    ) as InheritancableOrder[Key] | nil;
  };

  comOrders = () => this.com.orders;

  self = <Ord extends CmComOrder>(): Ord => this as never;

  isRealText = () => !!(this.text && this.isVisible);
  isChBlock = () => this.texti == null;

  lineChordLabels = (specialLinei: number, specialOrdi: number) => {
    return this.com.chordLabels[specialOrdi]?.[specialLinei] ?? [];
  };

  setRegions = <Ord extends CmComOrder>() =>
    (this._regions = cmComOrderMakeRegions<Ord>(this.self<Ord>(), this.text, this.repeats, this.comOrders() as Ord[]));

  static makeRepeatsFromRegions = <Ord extends CmComOrder>(regions: CmComOrderEditableRegion<Ord>[] | und) => {
    const repeats = {} as SpecialOrderRepeats;

    regions?.forEach(({ count, key, finLinei, finWordi, isFinWordiLast, startLinei, startWordi }) => {
      if (key === '.') {
        repeats[key] = count;
        return;
      }

      if (cmComOrderCheckRepeatKeyIsPortal(key)) {
        const portalKey = cmComOrderMakeRepeatPortalKey(
          finLinei,
          finWordi,
          takeCmComOrderRepeatPortalKeyLetter(key),
          cmComOrderCheckRepeatKeyIsPortalStart(key),
        );

        if (portalKey) repeats[portalKey] = count;

        return;
      }

      if (cmComOrderCheckRepeatKeyIsFlag(key)) {
        const flagKey = cmComOrderRepeatFlagKey(startLinei, startWordi);
        if (flagKey) repeats[flagKey] = count;

        return;
      }

      const resultKey = cmComOrderMakeRepeatInnerDiapasonKey(
        cmComOrderMakeRepeatInnerStartKey(startLinei, startWordi),
        cmComOrderMakeRepeatInnerEndKey(startLinei, isFinWordiLast, finLinei, finWordi),
      );

      if (resultKey) repeats[resultKey] = count;
    });

    return repeats;
  };

  private _rt: PRecord<TextCase, string | nil> = {};
  private _rrt: PRecord<string, string | nil> = {};
  repeatedText = (
    squareBracketsMode: CmComTextSquareBracketsMode,
    regions: CmComOrderEditableRegion<CmComOrder>[] | nil = this.regions,
    textCase?: TextCase | nil,
    replacedText?: string | nil,
  ) => {
    if (replacedText != null) {
      const cacheKey = `${squareBracketsMode}:${textCase ?? defaultTextCase}:${replacedText}`;
      const cached = this._rrt[cacheKey];
      if (cached != null) return cached;

      // Текст-замены делаются до формирования регионов повторов — маркеры встают на слова заменённого текста (уточнение пользователя, 2026-12-14).
      const text = this.transformedText(squareBracketsMode, textCase, replacedText);
      const replacedRegions = cmComOrderMakeRegions(
        this.self<CmComOrder>(),
        text,
        this.repeats,
        this.comOrders() as CmComOrder[],
      );

      return (this._rrt[cacheKey] = cmComOrderMakeRepeatedText(text, replacedRegions));
    }

    return (this._rt[textCase ?? defaultTextCase] ??= cmComOrderMakeRepeatedText(
      this.transformedText(squareBracketsMode, textCase),
      regions,
    ));
  };

  transformedText = (
    squareBracketsMode: CmComTextSquareBracketsMode,
    textCase?: TextCase | nil,
    replacedText?: string | nil,
  ) =>
    cmTransformToReadableText(
      this.com.bracketLevelHolder,
      replacedText ?? this.text,
      textCase,
      squareBracketsMode,
      replacedText == null ? '' : takeReplaceInTextExtraChars(replacedText, this.text),
    ).text;

  isVisibleOrd = () => !this.isHeaderNoneForce && this.isVisible;

  makeNewlinerSets = (
    nameSpaceiVariants: number[],
    line: CmComLineText,
    linei: CmComLinei,
    repeati: CmComNewlinerRepeati,
    originalLine?: CmBroadcastSlideLine | nil,
  ) => {
    const setHolder = this.com.newlinerSetHolder;
    const configSpace = this.com.top.nl?.[nameSpaceiVariants[0]] ?? this.com.top.nl?.[nameSpaceiVariants[1]];
    const ownSet = cmComNewlinerLineConfigToSet(configSpace?.[this.wid], linei, repeati);
    let firstSet;
    let currentSet = ownSet;

    const upperLine = makeCmComClearLineText(line);
    const origUpperLine = originalLine == null ? null : makeCmComClearLineText(originalLine.line);

    // Разбивка оригинальной строки считается до записей в держатель, чтобы не закрепить за ключами пустой набор (уточнение пользователя, 2026-12-28).
    const origOwnSet =
      originalLine == null
        ? null
        : cmComNewlinerLineConfigToSet(configSpace?.[originalLine.ord.wid], originalLine.linei, originalLine.repeati);
    const sharedOrigSet = origUpperLine == null ? null : setHolder[origUpperLine];
    const carriedSet = ownSet.size
      ? ownSet
      : origOwnSet?.size
        ? origOwnSet
        : sharedOrigSet instanceof Set && sharedOrigSet.size
          ? sharedOrigSet
          : ownSet;

    setHolder[upperLine] ??= carriedSet;
    if (origUpperLine != null) setHolder[origUpperLine] ??= carriedSet;

    if (!ownSet.size) {
      const holdSet = setHolder[upperLine];
      currentSet = firstSet = holdSet instanceof Set ? holdSet : ownSet;
    }

    return { ownSet, firstSet, currentSet, holdSet: setHolder[upperLine] ?? ownSet, upperLine };
  };
}
