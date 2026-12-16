import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';

export type CmEditorComScope =
  | AccessRightRule.CmCom
  | AccessRightRule.CmComMain
  | AccessRightRule.CmComApplicatura
  | AccessRightRule.CmComOrder
  | AccessRightRule.CmComTexts
  | AccessRightRule.CmComTextReplacements
  | AccessRightRule.CmComChords
  | AccessRightRule.CmComAudio
  | AccessRightRule.CmComCategories
  | AccessRightRule.CmComRepeats
  | AccessRightRule.CmComAudioMarks
  | AccessRightRule.CmComBroadcast
  | AccessRightRule.CmComLinks;
