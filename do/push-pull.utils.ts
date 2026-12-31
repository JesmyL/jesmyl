import { AudioLinkMap } from 'back/audio/lib/md5LinkRedirectDict.model';
import { NounPronsType } from 'back/complect/model';
import { UserId } from 'back/drizzle/schema/user';
import {
  ChordPack,
  CmCatWid,
  CmComAudioMarkPack,
  CmComCommentBlockDict,
  CmComInSchDayEvWr,
  CmComWid,
  CmComWidRefGroupDict,
  ConstantsConfig,
  EeStorePack,
  IExportableCat,
  IExportableCom,
  IExportableComInterpretation,
  IScheduleWidget,
  MenuComToolName,
  ScheduleWidgetDayEventMi,
  ScheduleWidgetDayi,
  ScheduleWidgetWid,
  UserInfo,
  UserLogin,
} from 'shared/api';
import { Bool } from 'shared/enums';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { UserAccessRoleStoraged } from 'shared/model/index/access-rights';
import { QuestionerBlank, QuestionerBlankWid } from 'shared/model/q';
import { QuestionerUserAnswer } from 'shared/model/q/answer';
import { StoragesRackStorageSaved, StoragesRackWid } from 'shared/model/storages/list.model';
import { StameskaIconName } from 'stameska-icon/pack';

export * from '../src/shared/utils';
export * from '../src/shared/utils/object.utils';

const dataSeparator = '#%^%#';

type Meta = {
  dir: keyof PullPushFileDirNameNet;
  dirDir: string;
  caseDir: `${string}/`;
  file: string;
  name: string;
  count: `${number}/${number}`;
  isFirst: boolean;
  isLast: boolean;
};

export const stringifyPulledFileDatasNl = (meta: Meta, data: unknown) =>
  `${JSON.stringify(meta)}${dataSeparator}${JSON.stringify(data)}\n`;

export const parsePulledFileDatas = (value: string) => {
  const separatori = value.indexOf(dataSeparator);
  const meta: Meta = JSON.parse(value.slice(0, separatori));
  const strData = value.slice(separatori + dataSeparator.length);

  return { strData, meta };
};

export const pullFilesExpressRoutePath = `/api/pull-files`;
export const pushFilesExpressRoutePath = `/api/push-files`;
export const pullCmAudiosExpressRoutePath = `/api/pull-cm-audios`;
export const pullFilesExpressSecretQueryName = 'secret_word';

/** Локальный каталог pull-push-файлов: всегда внутри `+case` рядом с кодом. */
export const makePullPushLocalDirPath = (caseDir: `${string}/`) => `src/back/${caseDir}+case/`;

export type PullPushFileDirNameNet = typeof pullPushFileDirNameNet;

const T = <Type, FileName extends string>() => 1 as never as { F: FileName; T: Type };

export const pullPushFileDirNameNet = {
  'apps/index/': {
    'users/': T<UserInfo & { id: UserId; isSilent?: Bool; mutedUntil?: number | nil; isSchEvProblemPush?: boolean }, UserLogin>(),

    'schedules/': T<OmitOwn<IScheduleWidget, 'm' | 'w'>, `${ScheduleWidgetWid}`>(),

    userRoles: T<UserAccessRoleStoraged, string>(),
    nouns: T<NounPronsType, string>(),
    pronouns: T<NounPronsType, string>(),
    constantsConfig: T<ConstantsConfig, string>(),
    otherFooterIcon: T<{ iconNames: StameskaIconName[] }, string>(),
  },

  'apps/cm/': {
    audioLinkMap: T<AudioLinkMap, string>(),
    comWidRefGroupDict: T<CmComWidRefGroupDict, string>(),
    comwVisits: T<PRecord<CmComWid, number>, string>(),
    chordTracks: T<ChordPack, string>(),
    eeStorage: T<EeStorePack, string>(),

    'cats/': T<IExportableCat, `${CmCatWid}`>(),
    'coms/': T<IExportableCom & { am?: CmComAudioMarkPack | nil }, `${CmComWid}`>(),

    'user2Com/': T<
      {
        coms?: PRecord<CmComWid, { fav?: 1; comm?: (CmComCommentBlockDict | nil)[] }>;
        ext?: { commAlts?: string[]; tools?: MenuComToolName[]; eTools?: CmEditorComToolName[] };
      },
      UserLogin
    >(),

    'schDayEvComHistory/': T<
      Record<
        ScheduleWidgetDayi,
        Record<ScheduleWidgetDayEventMi, { s: CmComWid[]; u: UserId; w: CmComInSchDayEvWr }[]>
      >,
      `${ScheduleWidgetWid}`
    >(),

    'sch2Com/': T<Record<CmComWid, { intp?: IExportableComInterpretation }>, `${ScheduleWidgetWid}`>(),
  },

  'apps/q/': {
    'blanks/': T<QuestionerBlank, `${QuestionerBlankWid}`>(),
    'answers/': T<QuestionerUserAnswer[], `${QuestionerBlankWid}`>(),
  },

  'apps/storages/': {
    'list/': T<StoragesRackStorageSaved, `${StoragesRackWid}`>(),
  },
} satisfies Record<string, Record<string, { F: unknown; T: unknown }>>;
