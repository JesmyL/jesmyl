import { makeRegExp, StrRegExp } from 'regexpert';
import { Langi, UserId } from 'shared/api';
import { ScheduleWidgetDayEventMi, ScheduleWidgetDayi, ScheduleWidgetWid } from 'shared/api/complect/schedule-widget';
import { TonType } from 'shared/const/cm/enums';
import { Bool } from 'shared/enums';
import {
  CmBroadcastMonolineSlide,
  CmBroadcastMonolineSlideSelectorId,
  CmComNewlinerSymbolFreeUpperCaseLine,
} from 'shared/model/cm/broadcast';
import { CmComMetricNum } from 'shared/model/cm/com-metric-nums';
import { forEachObjectEntries } from 'shared/utils/object.utils';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import {
  CmCatKind,
  CmCatWid,
  CmComIntensityLevel,
  CmComMod,
  CmComOrderWid,
  CmComWid,
  CmComWidRefGroupId,
  CmMeetingEventWid,
} from './enums';

export interface CmMp3Rule {
  w: number;
  url: string;
  attr: string;
  repReg: StrRegExp | '';
  repText: string;
  query: string;
  rdir?: string;
  textQuery?: string;
  isHTML?: 1;
}

export interface CmMp3ContainsPageResult {
  html: string;
  rule: CmMp3Rule;
}

export interface CmComBindAttach {
  comws?: CmComWid[];
  eventw?: CmMeetingEventWid;
}

export const enum SpecialOrderRepeatsKey {
  Self = '.',
  StartToEndLine = '2-3',
  Diapason = '2:0-3:2',
  LineWord = '2:0',
  Line = '2',
  Flag = '~3:2',

  // portal
  PortalStart = 'a0:0',
  PortalEnd = '0:0b',
}

export type SpecialOrderRepeatsInnerAnyKey =
  | SpecialOrderRepeatsKey.Diapason
  | SpecialOrderRepeatsKey.Flag
  | SpecialOrderRepeatsKey.StartToEndLine
  | SpecialOrderRepeatsKey.Self
  | SpecialOrderRepeatsKey.LineWord
  | SpecialOrderRepeatsKey.Line;

export type SpecialOrderRepeats = SPRecord<SpecialOrderRepeatsKey, number>;
export type OrderRepeats = number | SpecialOrderRepeats;

export type InheritancableOrder = {
  /** Повторения */
  r?: OrderRepeats | nil;
  /** Видимость блока */
  v?: Bool | nil;
};

type WatchInherited<K extends keyof InheritancableOrder> = (InheritancableOrder[K] | nil)[];

export type IExportableOrder = NullifyOptionals<
  InheritancableOrder & {
    /** Уникальный айди */
    w: CmComOrderWid;

    /** Ссылка на блок */
    a?: CmComOrderWid;

    /** Индекс текстового блока */
    t?: number;

    /** Индекс блока аккордов */
    c?: number;

    /** Без названия */
    e?: boolean | Bool;

    /** Открыто в свёрнутом режиме */
    o?: boolean | Bool;

    /** Тип блока */
    k?: CmComBlockKindKey;

    /** Позиции аккордов */
    p?: (number[] | nil)[] | nil;

    _v?: WatchInherited<'v'>;
    _r?: WatchInherited<'r'>;

    /** Собственная аппликатура звеньев ссылки (индексируется по anchorInheritIndex) */
    _p?: ((number[] | nil)[] | nil)[];

    /**
     * время создания (существует при времени жизни менее суток)
     */
    cre?: number;

    /** Модификаторы текущих состояний:
     * целая часть - значение модуляции
     * если дробная часть содержит "1" (2.1) - сменя типа тональности */
    md?: number;
  }
>;

export type IFixedCom = { w: CmComWid } & Partial<{
  ton: number;
  b: TonType | nil;
  /** MyFiles box id attached to this com; the cm broadcast screen uses it as the background (com fix wins over the screen config). */
  bgFileId: string;
  /** Electron WorkDir file path — the background source in the Electron build (com fix wins over the screen config). */
  bgFilePath: string;
}>;

export type IExportableComInterpretationSimpleValues = {
  /** уровень транспозиции песни */
  p?: number | nil;

  /** ударов в минуту */
  bpm?: number | nil;

  /** бемольная ли песня */
  b?: TonType | nil;
};

export type IExportableOrderInterpretation = {
  /** видимость блока **в специальной интерпритации** */
  v?: Bool | nil;

  md?: number;
};

export type IExportableComInterpretation = IExportableComInterpretationSimpleValues & {
  /** порядковые блоки **в специальной интерпритации** */
  o?: { [ordi: number]: IExportableOrderInterpretation | nil } | nil;
};

export type CmComSlideChangeMark = {
  /** Начальный текст слайда (первый записанный, никогда не промежуточный) */
  t: string;
  /** Старый текст слайда без декораций (обновляется при перезаписи пометки; в старых пометках отсутствует) */
  x?: string;
  /** ID редактора, создавшего или последним изменившего пометку (в старых пометках — логин строкой) */
  au: UserId | string;
};

export type CmComSlideChanges = {
  /** Метка времени последнего изменения текста: якорь 5-минутного дебаунса (поле `m` не подходит — двигается при любом изменении) */
  dl?: number;
  /** Флаг отправки PUSH-уведомления по текущему циклу исправлений */
  sh?: Bool;
} & {
  /** Пометки слайдов в своём пространстве `nl` */
  [nameSpacei: number]: PRecord<string, CmComSlideChangeMark> | undefined;
};

export type IExportableCom = NullifyOptionals<
  IExportableComInterpretationSimpleValues & {
    /** название песни */
    n: string;

    /** время создания - уникальный ID */
    w: CmComWid;

    /** время изменения */
    m: CmComMod;

    /** разбивка текстов на линии и слайды */
    nl?: (PRecord<CmComOrderWid, CmComNewlinerStrConfig.whole> | nil)[];

    /** язык песни */
    l: Langi;

    /** аудио файлы: хвосты md5-имён файлов (без расширения `.mp3`) */
    al?: CmAudioTail[];

    /** правила замены текста на лету */
    rp?: [...CmComTextReplacementRule[]];

    /** список текстов */
    t: string[];

    /** список аккорлов */
    c: string[];
    /** список сложных аккорлов */
    c1?: string[];

    /** порядковые блоки */
    o?: IExportableOrder[];

    /** размерность песни */
    s?: CmComMetricNum;

    /** интенсивность песни */
    d?: CmComIntensityLevel;

    isRemoved?: Bool;

    am?: CmComAudioMarkPack;

    amp?: CmComAudioMarkPlaceholders;

    /** исправления слайдов */
    sc?: CmComSlideChanges;
  }
>;

export const enum CmComCommentBlockSpecialSelector {
  Head = 'h',
  Kinds = 'k',
}

export type CmComNewlinerLineTextSetHolder = PRecord<CmComLineText, CmComNewlinerSymbolFreeUpperCaseLine> &
  PRecord<CmComNewlinerSymbolFreeUpperCaseLine, Set<CmComNewlinerWordi>>;

export const enum CmComLineText {
  line1 = 'Строка1',
  line2 = 'Вторая строка',
  line3 = 'Строка под номером три',
}

export type CmComLinei = NumberBrand<'CmComLinei'>;

export const CmComLineiNe = -1 as CmComLinei;
export const CmComLineiZero = 0 as CmComLinei;

export type CmComNewlinerRepeati = NumberBrand<'CmComNewlinerRepeati'>;

export const CmComNewlinerRepeatiZero = 0 as 0 & CmComNewlinerRepeati;

export type CmComNewlinerWordi = NumberBrand<'CmComNewlinerWordi'>;

export const CmComNewlinerWordiZero = 0 as 0 & CmComNewlinerWordi;
export const CmComNewlinerWordiNewLine = -1 as -1 & CmComNewlinerWordi;
export const CmComNewlinerWordiNotNewLine = 1 as 1 & CmComNewlinerWordi;

export type CmComNewlinerSamei = NumberBrand<'CmComNewlinerSamei'>;
export const CmComNewlinerSameiZero = 0 as CmComNewlinerSamei;

export const enum CmComNewlinerStrConfig {
  whole = '15.-2/12 9.01//34',
  line = '15.-2/12',
  repeat = '15.-2',
}

export type CmComTextReplacementRule = readonly [regExp: StrRegExp, replaceTo: string, options: string];

export const enum CmComTextReplacementOptionKey {
  /** простая строка (голый флаг: наличие `s` включает строку «Текст песни») */
  Scope = 's',
  /** хвосты md5-имён аудио */
  Tails = 't',
  /** идентификаторы порядковых блоков */
  Orders = 'o',
  /** правило отключено */
  Disabled = 'D',
}

export const enum CmComTextReplacementScope {
  /** простой текст: страница песни и простые слайды трансляции (аккорды показываются) */
  SimpleText = 1,
  /** трек-слайды: слайды PlayerPage, FollowScreen и трек-трансляции (без аккордов) */
  TrackSlides = 2,
}

export const enum CmComTextSquareBracketsMode {
  /** Оставить квадратные скобки без изменений */
  AsIs = 0,
  /** Заменить квадратные скобки на круглые с переносом строки через `</br>` */
  BrBrackets = 1,
  /** Заменить квадратные скобки на круглые с переносом строки через `\n` */
  NlBrackets = 2,
  /** Удалить квадратные скобки вместе с содержимым */
  Remove = 3,
}

export type CmComBracketLevelHolder = { level: number };

export type CmComCommentBlockSimpleSelector = CmComOrderWid | CmComCommentBlockSpecialSelector.Head;
export type CmComCommentBlockAnySelector = CmComOrderWid | CmComCommentBlockSpecialSelector;

export type CmComCommentBlockDict = SPRecord<CmComCommentBlockSimpleSelector, string[]> &
  SPRecord<CmComCommentBlockSpecialSelector.Kinds, SPRecord<CmComBlockKindKey, string>>;

export type ICmComCommentBlock = {
  comw: CmComWid;
  m: number;
  /** comment block dict list */
  dl?: (CmComCommentBlockDict | nil)[];
};

export type IExportableCat = NullifyOptionals<{
  /** время создания - уникальный ID */
  w: CmCatWid;
  /** время изменения; отсутствует в pull-артефактах, заполняется БД при импорте */
  m?: number;
  /** название категории */
  n: string;
  /** список песен */
  s?: CmComWid[];
  /** номера песен */
  d?: PRecord<CmComWid, number>;
  /** вид категории (список, по номерам из сборника, итд) */
  k: CmCatKind;

  isRemoved?: Bool;
}>;

export interface IExportableCols {
  coms: IExportableCom[];
  cats: IExportableCat[];
}

export type HttpLink = `http${string}`;
export type HttpNumLeadLinkKey = `${number}~`;
export type HttpNumLeadLink = `${HttpNumLeadLinkKey}${string}`;

const httpNumLeadLinkReg = makeRegExp('/^\\d+~/');

export const parseHttpNumLeadLink = (value: string | nil): HttpNumLeadLink | nil =>
  value && httpNumLeadLinkReg.test(value) ? (value as HttpNumLeadLink) : null;

export type CmAudioTail = StringBrand<'CmAudioTail'>;

const cmAudioTailReg = makeRegExp('/^[0-9a-f]{3,}$/i');

export const parseCmAudioTail = (value: string | nil): CmAudioTail | nil =>
  value && cmAudioTailReg.test(value) ? (value as CmAudioTail) : null;

export type CmAudioSrc = CmAudioTail | HttpNumLeadLink;

export const parseCmAudioSrc = (value: string | nil): CmAudioSrc | nil =>
  parseCmAudioTail(value) ?? parseHttpNumLeadLink(value);

export type CmComAudioMarkSelector = CmBroadcastMonolineSlideSelectorId | string;

export type CmComAudioMarkPackTime = NumberBrand<'CmComAudioMarkPackTime'>;
export type CmComAudioMarkPackTimeKey = SKey<CmComAudioMarkPackTime>;
export const CmComAudioMarkPackTimeZero = 0 as CmComAudioMarkPackTime;
export const CmComAudioMarkPackTimeOne = 1 as CmComAudioMarkPackTime;

export type CmComAudioMarkPack = SPRecord<CmAudioSrc, SPRecord<CmComAudioMarkPackTimeKey, CmComAudioMarkSelector>>;

export type CmComAudioMarkPlaceholderTrack = string[] | PRecord<string, number>;

export type CmComAudioMarkPlaceholders = SPRecord<CmAudioSrc, CmComAudioMarkPlaceholderTrack>;

/** Отбрасывает паки маркеров, ключ которых не является md5-хвостом (устаревшие numLead-ключи). */
export const filterCmComAudioMarkPack = (pack: CmComAudioMarkPack | nil): CmComAudioMarkPack | nil => {
  if (!pack) return null;

  const filteredPack: CmComAudioMarkPack = {};
  let isFiltered = false;

  forEachObjectEntries(pack, (src, marks) => {
    const tail = parseCmAudioTail(src);
    if (tail) filteredPack[tail] = marks;
    else isFiltered = true;
  });

  return isFiltered ? filteredPack : pack;
};

export type CmComAudioMarkEditPackValue = CmComAudioMarkSelector | null;

export type CmComAudioMarkEditPack = SPRecord<
  CmComWid,
  PRecord<CmAudioSrc, PRecord<CmComAudioMarkPackTimeKey, CmComAudioMarkEditPackValue>>
>;

export const enum MenuComToolName {
  MarkCom = 93,
  FullscreenMode = 42,
  ChordsVariant = 92,
  ShowTranslation = 61,
  ChordImages = 50,
  SelectedToggle = 20,
  OpenPlayer = 87,
  HideMetronome = 69,
  IsMiniAnchor = 53,
  QrShare = 90,
  CatsBinds = 76,
  ComComment = 11,
  CopyCom = 84,
  ChordHardLevel = 98,
  EditCom = 77,
  BemoledChords = 81,
  PlayerPlay = 99,
}

export type CmComWidRefGroupDict = SPRecord<CmComWid, CmComWidRefGroupId>;

export type CmScheduleDayEventComwsPack = {
  schw: ScheduleWidgetWid;
  dayi: ScheduleWidgetDayi;
  eventMi: ScheduleWidgetDayEventMi;
  comws: CmComWid[];
  fio: string;
  w: number;
};

export type CmAudioSlide = {
  slide?: CmBroadcastMonolineSlide;
  text: string;
  r?: { r: number };
  minText?: string;
  /** repeats remaining */
  rem?: number;
  time: CmComAudioMarkPackTime;
  timei: number;
  isChorded: boolean;
};
