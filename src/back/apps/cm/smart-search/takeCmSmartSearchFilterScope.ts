import { cmEditorComTabScopes } from 'shared/const/cm/cmEditorComTabScopes';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';
import { CmSmartSearchFilterEntry } from './cmSmartSearchFilter.model';

export const takeCmSmartSearchFilterScope = (entry: CmSmartSearchFilterEntry) =>
  cmEditorComTabScopes[entry.tab ?? CmEditorComTab.Watch];
