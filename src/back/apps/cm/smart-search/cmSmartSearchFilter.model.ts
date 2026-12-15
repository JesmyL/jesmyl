import { CmComWid, SokiVisit } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';

export type CmSmartSearchFilterResult = {
  comws: CmComWid[];
  error?: PRecord<CmComWid, string>;
  dsc?: PRecord<CmComWid, string>;
  query?: PRecord<CmComWid, string>;
};

export type CmSmartSearchFilterAction = (visitInfo: SokiVisit | nil) => Promise<CmSmartSearchFilterResult>;

export type CmSmartSearchFilterEntry = {
  action: CmSmartSearchFilterAction;
  tab?: CmEditorComTab;
};

export type CmSmartSearchFilterDict = PRecord<BackLocaleKey, CmSmartSearchFilterEntry>;
