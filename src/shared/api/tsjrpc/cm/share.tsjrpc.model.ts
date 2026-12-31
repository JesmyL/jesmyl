import {
  ChordPack,
  CmCatWid,
  CmComWid,
  CmComWidRefGroupDict,
  CmScheduleDayEventComwsPack,
  ComsInScheduleIntp,
  ConstantsConfig,
  ICmComCommentBlock,
  IExportableCat,
  IExportableCom,
  MenuComToolName,
} from 'shared/api/complect/apps';
import { CmRemovedComStub } from 'shared/model/cm/com.model';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';

export type CmShareTsjrpcModel = {
  editedCom: (args: { com: IExportableCom; mod: number }) => unknown;
  refreshComList: (args: {
    coms: (IExportableCom | CmRemovedComStub)[];
    modifiedAt: number;
    hiddenModifiedAt: number;
  }) => unknown;

  editedCat: (args: { cat: IExportableCat }) => unknown;
  refreshCatList: (args: { cats: IExportableCat[]; modifiedAt: number; existCatws: CmCatWid[] }) => unknown;

  editedChords: (args: { chords: ChordPack; modifiedAt: number }) => unknown;
  refreshChordPack: (args: { pack: ChordPack; modifiedAt: number }) => unknown;

  refreshComComments: (args: { comments: ICmComCommentBlock[]; mod: number; alts: string[] | nil }) => void;
  comFav_v1: (args: { fav: Record<CmComWid, Bool>; mod: number }) => void;
  favTools_v1: (args: { tools: MenuComToolName[]; mod: number }) => void;
  eTools: (args: { tools: CmEditorComToolName[]; mod: number }) => void;
  refreshComFavs: (args: { comws: CmComWid[]; mod: number }) => void;

  freshSchEvComIntp_v1: (args: { intps: ComsInScheduleIntp[]; mod: number }) => void;
  freshSchDayEvComws: (args: { packs: CmScheduleDayEventComwsPack[] | CmScheduleDayEventComwsPack }) => void;

  /** @deprecated */
  refreshConstConfig: (args: { config: Partial<ConstantsConfig>; mod: number }) => unknown;
  refreshComWidRefDict: (args: { refs: CmComWidRefGroupDict; mod: number }) => unknown;
};
