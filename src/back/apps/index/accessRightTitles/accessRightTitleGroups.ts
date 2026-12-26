import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';

export const accessRightTitleGroups = [
  { title: BackLocaleKey.AccessRightScopeGeneralTitle, rules: [AccessRightRule.GeneralAll] },
  {
    title: BackLocaleKey.AccessRightScopeCmTitle,
    rules: [
      AccessRightRule.CmEditor,
      AccessRightRule.CmCategory,
      AccessRightRule.CmCom,
      AccessRightRule.CmComMain,
      AccessRightRule.CmComApplicatura,
      AccessRightRule.CmComOrder,
      AccessRightRule.CmComOrderEssence,
      AccessRightRule.CmComTexts,
      AccessRightRule.CmComTextReplacements,
      AccessRightRule.CmComChords,
      AccessRightRule.CmComAudio,
      AccessRightRule.CmComCategories,
      AccessRightRule.CmComRepeats,
      AccessRightRule.CmComAudioMarks,
      AccessRightRule.CmComBroadcast,
      AccessRightRule.CmComCorrects,
      AccessRightRule.CmComLinks,
      AccessRightRule.CmComInterpretation,
      AccessRightRule.CmChords,
      AccessRightRule.CmEvents,
      AccessRightRule.CmYoYeRules,
      AccessRightRule.CmConstants,
      AccessRightRule.CmHiddenComs,
    ],
  },
  { title: BackLocaleKey.AccessRightScopeSchTitle, rules: [AccessRightRule.SchSchedule] },
  { title: BackLocaleKey.AccessRightScopeQTitle, rules: [AccessRightRule.QEditor] },
  { title: BackLocaleKey.AccessRightScopeStoragesTitle, rules: [AccessRightRule.StoragesList] },
  { title: BackLocaleKey.AccessRightScopeDashTitle, rules: [AccessRightRule.DashVisitsDashboard] },
] as const satisfies readonly { title: BackLocaleKey; rules: readonly AccessRightRule[] }[];
