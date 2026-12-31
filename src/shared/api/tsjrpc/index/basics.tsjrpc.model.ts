import { DeviceId, Langi } from 'shared/api/complect/enums';
import { PushSubscriptionPayload } from 'shared/api/complect/push.model';
import {
  FrontErrorReport,
  LocalSokiAuth,
  SokiAuthLogin,
  TelegramNativeAuthUserData,
  UserLogin,
} from 'shared/api/complect/soki.model';
import { Bool } from 'shared/enums';
import { ConstantsConfig } from 'shared/model/constantsConfig';
import { LocaleBase } from 'shared/model/+locale/base';
import { LocaleGroupsModifiedAt } from 'shared/model/+locale/locConf.model';
import { AccessRightTitleGroup, UserAccessRole, UserAccessRoleInfo } from 'shared/model/index/access-rights';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { UserInfoDictRow } from 'shared/model/index/user.model';
import { IndexValues } from 'shared/model/index/other';
import { PushLogoutEvent } from 'shared/model/index/push.model';
import { CRUDOperation } from 'shared/utils/index/utils';
import { StameskaIconName } from 'stameska-icon/pack';
import { StameskaIconPack } from 'stameska-icon/utils';

export interface UserPushInfo {
  isSilent: Bool;
  hasSubscription: Bool;
  isMuted: Bool;
}

export type IndexTsjrpcModel = {
  requestFreshes: (args: {
    lastModfiedAt: number;
    iconPacks: StameskaIconName[] | nil;
    iconsMd5Hash: string;
    otherFooterIcon?: StameskaIconName | nil;
  }) => void;
  getDeviceId: () => DeviceId;
  getDeviceEmoji: () => string;

  getPushVapidPublicKey: () => string;
  subscribePush: (args: { subscription: PushSubscriptionPayload }) => void;
  unsubscribePush: (args: { endpoint: string }) => void;
  unsubscribePushOnLogout: (args: PushLogoutEvent) => void;
  getPushSettings: () => { mutedUntil: number | nil; isSilent: Bool };
  updatePushSettings: (args: { mutedUntil: number | nil; isSilent: Bool }) => void;
  getUserPushInfo: (args: { login: SokiAuthLogin }) => UserPushInfo;

  authMeByTelegramNativeButton: (args: { user: TelegramNativeAuthUserData }) => { token: string; auth: LocalSokiAuth };
  authMeByTelegramMiniButton: (args: { user: TelegramNativeAuthUserData }) => { token: string; auth: LocalSokiAuth };
  authMeByTelegramInScheduleDay: (args: { user: TelegramNativeAuthUserData }) => { token: string; auth: LocalSokiAuth };
  authMeByTelegramBotNumber: (args: { secretNumber: number }) => { token: string; auth: LocalSokiAuth };

  sendEmailOTP_v1: (args: { email: string }) => { email: string };
  sendBindEmailOTP: (args: { email: string }) => { email: string };
  authByEmailOTP: (args: { otp: number }) => { token: string; auth: LocalSokiAuth };
  bindEmailByOTP: (args: { otp: number }) => { fioOrNick: string };

  getFreshAppVersion: () => number;
  getFreshAppVersion_1: () => { num: number; text: string; action: string };
  getIndexValues: () => IndexValues;

  getOtherFooterIcons: () => { iconNames: StameskaIconName[] };
  updateOtherFooterIcons: (args: { iconNames: StameskaIconName[] }) => { iconNames: StameskaIconName[] };
  updateOtherFooterIcon: (args: object) => { icon: StameskaIconName };

  getAccessRightTitles_1: () => AccessRightTitleGroup[];
  getUserInfoDict_1: () => PRecord<UserLogin, UserInfoDictRow>;
  requestMyAccessRights: () => void;
  getRoleUnfoDict_1: () => PRecord<UserAccessRole, UserAccessRoleInfo>;

  updateUserAccessRight_1: (args: {
    login: SokiAuthLogin;
    rule: AccessRightRule;
    operation: CRUDOperation;
  }) => PRecord<UserLogin, UserInfoDictRow>;

  updateRoleAccessRight_1: (args: {
    role: UserAccessRole;
    rule: AccessRightRule;
    operation: CRUDOperation;
  }) => PRecord<UserAccessRole, UserAccessRoleInfo> | null;

  updateUserAccessRole_1: (args: {
    login: SokiAuthLogin;
    role: UserAccessRole | nil;
  }) => PRecord<UserLogin, UserInfoDictRow> | null;

  updateUserSchEvProblemPush: (args: { login: SokiAuthLogin; value: boolean }) => PRecord<UserLogin, UserInfoDictRow>;

  addNewAccessRole_1: (args: { role: UserAccessRole }) => PRecord<UserAccessRole, UserAccessRoleInfo> | null;

  getIconExistsPacks: (args: { page: number; pageSize: number; searchTerm: string }) => {
    packs: StameskaIconPack[];
  };
  getIconPack: (args: { icon: StameskaIconName }) => { pack: StameskaIconPack };

  writeNounPron: (args: { noun?: string; pron?: string; level: number }) => void;
  getNounPron: (args: { noun?: string; pron?: string }) => {
    nouns?: string[];
    prons?: string[];
    result: string;
  };

  updateConstConfig: (args: { config: Partial<ConstantsConfig> }) => void;

  reqLocaleBaseConfig: () => void;
  reqLocaleEditorConfig: () => void;
  reqLocaleDynConfig: (args: { langi: Langi }) => void;

  requestFreshLocales: (args: { mods: LocaleGroupsModifiedAt }) => void;
  requestFreshRemoteLocales: (args: { modByLangi: Record<Langi, number> } | { langi?: Langi; mod: number }) => {
    texts: Record<number, string | number>;
    mod: number;
  } | null;
  requestFreshBaseLocalesFor: (args: { langi: Langi; lastModifiedAt: number }) => {
    base: LocaleBase<Langi>;
    mod: number;
  } | null;

  reportFrontError: (report: FrontErrorReport) => void;
};
