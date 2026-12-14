import { CmComWid } from 'shared/api/complect/apps';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';

export type CmSchEvComProblem = {
  titles: string[];
  tab: CmEditorComTab;
};

export type CmSchEvComProblems = PRecord<CmComWid, CmSchEvComProblem>;
