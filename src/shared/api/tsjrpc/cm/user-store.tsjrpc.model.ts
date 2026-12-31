import { CmComWid, MenuComToolName } from 'shared/api/complect/apps';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';

export type CmUserStoreTsjrpcModel = {
  comFav_v1: (args: { fav: Record<CmComWid, Bool> }) => void;
  favTools_v1: (args: { tools: MenuComToolName[] }) => void;
  eTools: (args: { tools: CmEditorComToolName[] }) => void;
};
