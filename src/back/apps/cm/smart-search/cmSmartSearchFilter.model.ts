import { CmComWid, SokiAuthLogin, SokiVisit } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';

export type CmSmartSearchFilterResult = {
  comws: CmComWid[];
  error?: PRecord<CmComWid, string>;
  dsc?: PRecord<CmComWid, string>;
  query?: PRecord<CmComWid, string>;
  tabs?: PRecord<CmComWid, CmEditorComTab>;
};

export type CmSmartSearchFilterAction = (
  visitInfo: SokiVisit | nil,
  login?: SokiAuthLogin | nil,
) => Promise<CmSmartSearchFilterResult>;

export type CmSmartSearchFilterEntry = {
  action: CmSmartSearchFilterAction;
  tab?: CmEditorComTab;
};

export type CmSmartSearchFilterDict = PRecord<BackLocaleKey, CmSmartSearchFilterEntry>;
