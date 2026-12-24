import {
  AttTranslatorType,
  IScheduleWidget,
  IScheduleWidgetDayEvent,
  IScheduleWidgetExportableTeam,
  IScheduleWidgetComsRights,
  IScheduleWidgetPeriod,
  ScheduleAttachmentTypeScopeProps,
  ScheduleDayEventAttachmentScopeProps,
  ScheduleDayEventScopeProps,
  ScheduleDayScopeProps,
  ScheduleEventTypeAttImagineScopeProps,
  ScheduleEventTypeScopeProps,
  ScheduleGameCriteriaScopeProps,
  ScheduleGameScopeProps,
  ScheduleListCategoryScopeProps,
  ScheduleRoleScopeProps,
  ScheduleScopeProps,
  ScheduleUnitScopeProps,
  ScheduleUserListMemberScopeProps,
  ScheduleUserScopeProps,
  ScheduleWidgetAttKey,
  ScheduleWidgetAttOwnValue,
  ScheduleWidgetAttRef,
  ScheduleWidgetDayEventMi,
  ScheduleWidgetPhotoKey,
  ScheduleWidgetUserMi,
  ScheduleWidgetWid,
  ScheduleAppInform,
  UserId,
} from 'shared/api';
import { ScheduleUserDisplayInfo } from 'shared/model/index/user.model';

type Callback<Value> = (args: { props: ScheduleScopeProps; value: Value }) => IScheduleWidget;

export type SchGeneralTsjrpcModel = {
  create: (args: { title: string }) => IScheduleWidget;
  remove: (args: { props: ScheduleScopeProps }) => IScheduleWidget;
  copySchedule: (args: { props: ScheduleScopeProps; schedule: IScheduleWidget }) => IScheduleWidget;
  setDefaultUserRights: (args: { props: ScheduleScopeProps; R: number }) => IScheduleWidget;
  setScheduleRegisterType: (args: { props: ScheduleScopeProps; type: number }) => IScheduleWidget;
  setComsRights: (args: { props: ScheduleScopeProps; value: IScheduleWidgetComsRights | nil }) => IScheduleWidget;

  rename: Callback<string>;
  setTopic: Callback<string>;
  setDescription: Callback<string>;
  setStartTime: Callback<number>;
  setSchedulePeriod: (args: { props: ScheduleScopeProps; period: IScheduleWidgetPeriod | nil }) => IScheduleWidget;
  setFirstDayAsTech: Callback<1 | und>;
  setPaused: Callback<1 | und>;
  setIsRemoteControlsAllowed: Callback<1 | und>;

  setAppInform: Callback<ScheduleAppInform>;
};

export type SchUsersTsjrpcMethods = {
  getScheduleUsersDisplayInfo: (args: { userIds: UserId[] }) => ScheduleUserDisplayInfo[];
  addUsersByExcel: (args: { props: ScheduleScopeProps; users: { fio: string }[] }) => IScheduleWidget;
  addUserByQr: (args: { props: ScheduleScopeProps; login: string }) => IScheduleWidget;
  addMe: (args: { props: ScheduleScopeProps; place: string }) => IScheduleWidget;
  addMeByInvite: (args: { props: ScheduleScopeProps; inviteHash: string }) => IScheduleWidget;
  removeMe: (args: { props: ScheduleScopeProps }) => IScheduleWidget;
  setUserRights: (args: { props: ScheduleUserScopeProps; R: number }) => IScheduleWidget;
  addUserListUnitMembership: (args: { props: ScheduleUserListMemberScopeProps; value: number }) => IScheduleWidget;
  removeUserListUnitMembership: (args: { props: ScheduleUserListMemberScopeProps }) => IScheduleWidget;
};

export type SchPhotosTsjrpcMethods = {
  getSharedPhotos: (args: { schw: ScheduleWidgetWid }) => { key: ScheduleWidgetPhotoKey; src: string }[];
  putSharedPhotos: (args: { schw: ScheduleWidgetWid; photoDict: Record<ScheduleWidgetPhotoKey, string> }) => {
    addedCount: number;
    loadedCount: number;
  };
};

export type SchListsTsjrpcMethods = {
  createCategory: (args: { props: ScheduleScopeProps }) => IScheduleWidget;
  createUnit: (args: { props: ScheduleScopeProps; cati: number }) => IScheduleWidget;
  setCategoryTitle: (args: { props: ScheduleListCategoryScopeProps; value: string }) => IScheduleWidget;
  setCategoryIcon: (args: { props: ScheduleListCategoryScopeProps; value: KnownStameskaIconName }) => IScheduleWidget;
  setCategoryMembersTitle: (args: { props: ScheduleListCategoryScopeProps; value: string }) => IScheduleWidget;
  setCategoryMentorsTitle: (args: { props: ScheduleListCategoryScopeProps; value: string }) => IScheduleWidget;

  setUnitTitle: (args: { props: ScheduleUnitScopeProps; value: string; cati: number }) => IScheduleWidget;
  setUnitDescription: (args: { props: ScheduleUnitScopeProps; value: string; cati: number }) => IScheduleWidget;
};

export type SchRolesTsjrpcMethods = {
  createRole: (args: { props: ScheduleScopeProps }) => IScheduleWidget;
  setRoleIcon: (args: {
    props: ScheduleRoleScopeProps;
    value: KnownStameskaIconName;
    roleTitle: string;
  }) => IScheduleWidget;
  setRoleTitle: (args: { props: ScheduleRoleScopeProps; value: string; prevTitle: string }) => IScheduleWidget;
  addRoleCategory: (args: { props: ScheduleScopeProps }) => IScheduleWidget;
  setRoleCategoryTitle: (args: {
    props: ScheduleScopeProps;
    cati: number;
    title: string;
    prevTitle: string;
  }) => IScheduleWidget;

  setCategoryForRole: (args: {
    props: ScheduleRoleScopeProps;
    value: number;
    roleTitle: string;
    catTitle: string;
  }) => IScheduleWidget;

  setRoleUser: (args: {
    props: ScheduleRoleScopeProps;
    value: ScheduleWidgetUserMi;
    roleTitle: string;
    userName: string;
  }) => IScheduleWidget;
  makeFreeRole: (args: { props: ScheduleRoleScopeProps; value: string }) => IScheduleWidget;
};

export type SchGamesTsjrpcMethods = {
  addGame: (args: { props: ScheduleScopeProps }) => IScheduleWidget;
  setTeams: (args: { props: ScheduleGameScopeProps; value: IScheduleWidgetExportableTeam[] }) => IScheduleWidget;
  setTitle: (args: { props: ScheduleGameScopeProps; value: string; prevTitle: string }) => IScheduleWidget;
  toggleStrikedUser: (args: {
    props: ScheduleScopeProps;
    userMi: ScheduleWidgetUserMi;
    userName: string;
  }) => IScheduleWidget;
  addCriteria: (args: { props: ScheduleScopeProps }) => IScheduleWidget;
  setCriteriaTitle: (args: {
    props: ScheduleGameCriteriaScopeProps;
    value: string;
    prevTitle: string;
  }) => IScheduleWidget;
  setSortedDict: (args: {
    props: ScheduleGameCriteriaScopeProps;
    value: Record<ScheduleWidgetUserMi, number>;
    criteriaTitle: string;
  }) => IScheduleWidget;
};

export type SchDaysTsjrpcMethods = {
  addDay: (args: { props: ScheduleScopeProps }) => IScheduleWidget;
  setBeginTime: (args: { props: ScheduleDayScopeProps; value: string }) => IScheduleWidget;
  setEventList: (args: {
    props: ScheduleDayScopeProps;
    list: OmitOwn<IScheduleWidgetDayEvent, 'mi'>[];
  }) => IScheduleWidget;
  setTopic: (args: { props: ScheduleDayScopeProps; value: string }) => IScheduleWidget;
  setDescription: (args: { props: ScheduleDayScopeProps; value: string }) => IScheduleWidget;
  addEvent: (args: { props: ScheduleDayScopeProps; value: number }) => IScheduleWidget;
  removeEvent: (args: {
    props: ScheduleDayScopeProps;
    value: { eventMi: ScheduleWidgetDayEventMi; eventTypeTitle: string };
  }) => IScheduleWidget;
  moveEvent: (args: {
    props: ScheduleDayScopeProps;
    value: { eventMi: ScheduleWidgetDayEventMi; beforei: number };
  }) => IScheduleWidget;
};

export type SchDayEventsTsjrpcMethods = {
  setTopic: (args: { props: ScheduleDayEventScopeProps; value: string }) => IScheduleWidget;
  setDescription: (args: { props: ScheduleDayEventScopeProps; value: string }) => IScheduleWidget;
  setTm: (args: { props: ScheduleDayEventScopeProps; value: number }) => IScheduleWidget;
  setIsNeedAppInform: (args: { props: ScheduleDayEventScopeProps; value: Bool }) => IScheduleWidget;
  toggleIsSecret: (args: { props: ScheduleDayEventScopeProps; value: void }) => IScheduleWidget;

  // attachments
  addAttachment: (args: {
    props: ScheduleDayEventScopeProps;
    attKey: ScheduleWidgetAttKey;
    defaultValue: ScheduleWidgetAttOwnValue;
  }) => IScheduleWidget;

  addAttachmentRef: (args: {
    props: ScheduleDayEventScopeProps;
    attKey: ScheduleWidgetAttKey;
    attRef: ScheduleWidgetAttRef;
  }) => IScheduleWidget;

  removeAttachment: (args: { props: ScheduleDayEventScopeProps; attKey: ScheduleWidgetAttKey }) => IScheduleWidget;

  updateCheckListAttachmentValue: (args: {
    props: ScheduleDayEventAttachmentScopeProps;
    itemMi: number | null;
    key: Bool | null;
    value: string | null;
  }) => IScheduleWidget;

  putKeyValueAttachment: (args: {
    props: ScheduleDayEventAttachmentScopeProps;
    key: number | string | boolean;
    value: string | number | [] | null;
  }) => IScheduleWidget;

  setKeyValueAttachmentKey: (args: {
    props: ScheduleDayEventAttachmentScopeProps;
    itemMi: number;
    value: string | number | boolean;
  }) => IScheduleWidget;
  changeKeyValueAttachmentKey: (args: {
    props: ScheduleDayEventAttachmentScopeProps;
    key: string | number | boolean;
    value: string | number | boolean;
  }) => IScheduleWidget;
  setKeyValueAttachmentValue: (args: {
    props: ScheduleDayEventAttachmentScopeProps;
    itemMi: number;
    value: string | number | [] | null;
  }) => IScheduleWidget;
  addKeyValueAttachmentListItem: (args: {
    props: ScheduleDayEventAttachmentScopeProps;
    itemMi: number;
    value: string | number;
  }) => IScheduleWidget;
  setKeyValueAttachmentListItemValue: (args: {
    props: ScheduleDayEventAttachmentScopeProps;
    itemMi: number;
    valuei: number;
    value: string | number;
  }) => IScheduleWidget;

  removeKeyValueAttachmentListItemValue: (args: {
    props: ScheduleDayEventAttachmentScopeProps;
    itemMi: number;
    value: string | number;
  }) => IScheduleWidget;

  transferKeyValueAttachment: (args: {
    props: ScheduleDayEventAttachmentScopeProps;
    grabbedItemMi: number | null;
    targetItemMi: number | null;
  }) => IScheduleWidget;

  moveKeyValueAttachmentListItem: (args: {
    props: ScheduleDayEventAttachmentScopeProps;
    itemMi: number;
    value: string | number;
  }) => IScheduleWidget;

  // rating
  setRatePoint: (args: {
    props: ScheduleDayEventScopeProps;
    userMi: ScheduleWidgetUserMi;
    ratePoint: number;
    userName: string;
  }) => IScheduleWidget;

  setRateComment: (args: {
    props: ScheduleDayEventScopeProps;
    userMi: ScheduleWidgetUserMi;
    comment: string;
    userName: string;
  }) => IScheduleWidget;
};

export type SchEventCommentsTsjrpcMethods = {
  setEventComment: (args: { schw: ScheduleWidgetWid; eventMi: ScheduleWidgetDayEventMi; text: string }) => void;
  dropEventComment: (args: { schw: ScheduleWidgetWid; eventMi: ScheduleWidgetDayEventMi }) => void;
  takeEventComments: (args: { schw: ScheduleWidgetWid; eventMi: ScheduleWidgetDayEventMi }) => {
    userId: UserId;
    text: string;
    createdAt: number;
  }[];
};

export type SchEventTypesTsjrpcMethods = {
  create: (args: { props: ScheduleScopeProps; title: string; tm: number }) => IScheduleWidget;
  putMany: (args: { props: ScheduleScopeProps; tatts: { title: string; tm: number }[] }) => IScheduleWidget;
  setTitle: (args: { props: ScheduleEventTypeScopeProps; value: string; prevTitle: string }) => IScheduleWidget;
  setTm: (args: { props: ScheduleEventTypeScopeProps; tm: number }) => IScheduleWidget;
  bindAttImagine: (args: {
    props: ScheduleEventTypeAttImagineScopeProps;
    attTranslatorType: AttTranslatorType;
  }) => IScheduleWidget;
  removeAttImagine: (args: { props: ScheduleEventTypeAttImagineScopeProps }) => IScheduleWidget;
  setAttImaginePeriod: (args: {
    props: ScheduleEventTypeAttImagineScopeProps;
    value: AttTranslatorType;
  }) => IScheduleWidget;
};

export type SchAttachmentTypesTsjrpcMethods = {
  create: (args: { props: ScheduleScopeProps }) => IScheduleWidget;
  setTitle: (args: { props: ScheduleAttachmentTypeScopeProps; value: string; prevTitle: string }) => IScheduleWidget;
  setDescription: (args: {
    props: ScheduleAttachmentTypeScopeProps;
    value: string;
    tattTitle: string;
  }) => IScheduleWidget;
  setIcon: (args: {
    props: ScheduleAttachmentTypeScopeProps;
    value: KnownStameskaIconName;
    tattTitle: string;
  }) => IScheduleWidget;
  setUse: (args: { props: ScheduleAttachmentTypeScopeProps; value: number; tattTitle: string }) => IScheduleWidget;
  setRolesUses: (args: {
    props: ScheduleAttachmentTypeScopeProps;
    value: number;
    tattTitle: string;
  }) => IScheduleWidget;
  setListsUses: (args: {
    props: ScheduleAttachmentTypeScopeProps;
    value: number;
    tattTitle: string;
  }) => IScheduleWidget;

  createTitleValue: (args: {
    props: ScheduleAttachmentTypeScopeProps;
    tattTitle: string;
    titlesCount: number;
  }) => IScheduleWidget;

  setTitleValue: (args: {
    props: ScheduleAttachmentTypeScopeProps;
    titlei: number;
    value: string;
    tattTitle: string;
    prevTitle: string;
  }) => IScheduleWidget;

  setWhoCanLevel: (args: {
    props: ScheduleAttachmentTypeScopeProps;
    rule: 'R' | 'U';
    value: number;
    tattTitle: string;
  }) => IScheduleWidget;

  toggleUserWhoCan: (args: {
    props: ScheduleAttachmentTypeScopeProps;
    rule: 'Rs' | 'Us';
    userMi: ScheduleWidgetUserMi;
    tattTitle: string;
    userName: string;
  }) => IScheduleWidget;
};
