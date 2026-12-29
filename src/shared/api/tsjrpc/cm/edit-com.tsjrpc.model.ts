import {
  CmAudioSrc,
  CmAudioTail,
  CmComIntensityLevel,
  CmComLinei,
  CmComNewlinerRepeati,
  CmComNewlinerWordi,
  CmComOrderWid,
  CmComSlideChanges,
  CmComTextReplacementRule,
  CmComWid,
  HttpNumLeadLink,
  IExportableCom,
} from 'shared/api/complect/apps';
import { TonType } from 'shared/const/cm/enums';
import { CmComMetricNum } from 'shared/model/cm/com-metric-nums';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import {
  CmComRpOptionStatus,
  CmComRpOptionsStatusesArgs,
  CmComRpPreviewArgs,
  CmComRpPreviewBlock,
  CmComRpValidationConfig,
} from './edit-com.rp.model';

type SimpleComValueSetter<Value> = (args: { comw: CmComWid; value: Value }) => CmComWid;

/** Полезная нагрузка создания песни: `al` несёт ещё не привязанные http-ссылки, которые сервер преобразует в хвосты md5. */
export type CmComCreatePayload = OmitOwn<IExportableCom, 'w' | 'al'> & { al?: (HttpNumLeadLink | CmAudioTail)[] };

export type CmEditComTsjrpcModel = {
  newCom: (args: { value: CmComCreatePayload }) => CmComWid;

  rename: SimpleComValueSetter<string>;
  changeRp: (args: { comw: CmComWid; rp: CmComTextReplacementRule[] }) => CmComWid;
  destroy: (args: { comw: CmComWid }) => string;
  setBpM: SimpleComValueSetter<number | nil>;
  setMeterSize: SimpleComValueSetter<CmComMetricNum>;
  changeLanguage: SimpleComValueSetter<number>;
  changeDrive: SimpleComValueSetter<CmComIntensityLevel>;
  changeTon: SimpleComValueSetter<number>;
  makeBemoled: SimpleComValueSetter<TonType>;
  changeHidden: SimpleComValueSetter<Bool>;

  toggleAudioLink: (args: { comw: CmComWid; link: CmAudioSrc }) => void;
  uploadComAudio: (args: { comw: CmComWid; name: string; data: string }) => { tail: CmAudioTail };
  removeComAudio: (args: { comw: CmComWid; tail: CmAudioTail }) => void;
  takeComAudioTailUsingComwsCount: (args: { tail: CmAudioTail }) => number;

  changeChordBlock: (args: { texti: number; comw: CmComWid; value: string; isHard: Bool }) => CmComWid;
  changeTextBlock: (args: { texti: number; comw: CmComWid; value: string }) => CmComWid;
  textCaps: (args: { comw: CmComWid; texts: string[] }) => CmComWid;

  insertChordBlock: (args: { value: string; comw: CmComWid; insertToi: number; isHard: Bool }) => CmComWid;
  removeChordBlock: (args: { comw: CmComWid; value: string; removei: number }) => CmComWid;

  insertTextBlock: (args: { value: string; comw: CmComWid; insertToi: number }) => CmComWid;
  removeTextBlock: (args: { comw: CmComWid; value: string; removei: number }) => CmComWid;

  removeComSlideChangeMark: (args: {
    comw: CmComWid;
    nameSpacei: number;
    strid: CmBroadcastMonolineSlideOrdStrId;
  }) => CmComWid;

  takeComSlideChanges: (args: { comw: CmComWid }) => CmComSlideChanges | nil;

  remove: (args: { comw: CmComWid }) => CmComWid;
  bringBackToLife: (args: { comw: CmComWid }) => CmComWid;

  takeRemovedComs: () => IExportableCom[];

  previewRp: (args: CmComRpPreviewArgs) => CmComRpPreviewBlock[];

  takeRpOptionsStatuses: (args: CmComRpOptionsStatusesArgs) => CmComRpOptionStatus[];

  takeRpValidationConfig: () => CmComRpValidationConfig;

  switchNLWord_v1: (args: {
    comw: CmComWid;
    ordw: CmComOrderWid;
    linei: CmComLinei;
    repeati: CmComNewlinerRepeati;
    wordi: CmComNewlinerWordi;
    spacei: number;
  }) => void;

  removeNL_v1: (args: {
    comw: CmComWid;
    ordw: CmComOrderWid;
    linei: CmComLinei;
    repeati: CmComNewlinerRepeati | null;
    spacei: number;
  }) => void;

  switchNLBr_v1: (args: {
    comw: CmComWid;
    ordw: CmComOrderWid;
    linei: CmComLinei;
    repeati: CmComNewlinerRepeati;
    wordi: CmComNewlinerWordi;
    spacei: number;
  }) => void;

  copyNL: (args: { comw: CmComWid; fromSpacei: number; toSpacei: number }) => void;
};
