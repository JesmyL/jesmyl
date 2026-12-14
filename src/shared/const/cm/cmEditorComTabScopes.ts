import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';
import { CmEditorComScope } from 'shared/model/cm/cm-editor-com-scope.model';

export const cmEditorComTabScopes: Record<CmEditorComTab, CmEditorComScope> = {
  [CmEditorComTab.Watch]: 'COM',
  [CmEditorComTab.Txt]: 'COM_TXT',
  [CmEditorComTab.Ch]: 'COM_CH',
  [CmEditorComTab.Ord]: 'COM_ORD',
  [CmEditorComTab.Aps]: 'COM_APPS',
  [CmEditorComTab.Rep]: 'COM_REP',
  [CmEditorComTab.Cat]: 'COM_CAT',
  [CmEditorComTab.Audio]: 'COM_AUDIO',
  [CmEditorComTab.Tr]: 'COM_TR',
  [CmEditorComTab.Rp]: 'COM_RP',
  [CmEditorComTab.Points]: 'COM_AMARK',
  [CmEditorComTab.Ref]: 'COM_REF',
  [CmEditorComTab.Main]: 'COM_MAIN',
};
