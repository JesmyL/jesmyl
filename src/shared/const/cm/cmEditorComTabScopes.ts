import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';
import { CmEditorComScope } from 'shared/model/cm/cm-editor-com-scope.model';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';

export const cmEditorComTabScopes: Record<CmEditorComTab, CmEditorComScope> = {
  [CmEditorComTab.Watch]: AccessRightRule.CmCom,
  [CmEditorComTab.Txt]: AccessRightRule.CmComTexts,
  [CmEditorComTab.Ch]: AccessRightRule.CmComChords,
  [CmEditorComTab.Ord]: AccessRightRule.CmComOrder,
  [CmEditorComTab.Aps]: AccessRightRule.CmComApplicatura,
  [CmEditorComTab.Rep]: AccessRightRule.CmComRepeats,
  [CmEditorComTab.Cat]: AccessRightRule.CmComCategories,
  [CmEditorComTab.Audio]: AccessRightRule.CmComAudio,
  [CmEditorComTab.Tr]: AccessRightRule.CmComBroadcast,
  [CmEditorComTab.Rp]: AccessRightRule.CmComTextReplacements,
  [CmEditorComTab.Points]: AccessRightRule.CmComAudioMarks,
  [CmEditorComTab.Ref]: AccessRightRule.CmComLinks,
  [CmEditorComTab.Main]: AccessRightRule.CmComMain,
};
