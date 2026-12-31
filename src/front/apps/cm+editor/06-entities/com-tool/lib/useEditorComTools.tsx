import { makeCmComToolMigratableList, makeCmComToolMigratableTop } from '$cm/entities/com-tool';
import { cmComEditorTopToolsAtom } from '$cm/entities/index';
import { saveCmEditorComTools } from '$cm+editor/shared/lib/saveCmEditorComTools.utils';
import { cmEditorComToolDict, cmEditorComToolKeys } from './toolsDict';

export const useCmEditorComToolList = makeCmComToolMigratableList(
  cmEditorComToolDict,
  cmEditorComToolKeys,
  cmComEditorTopToolsAtom,
  saveCmEditorComTools,
);

export const useCmEditorComToolTop = makeCmComToolMigratableTop(cmEditorComToolDict, cmComEditorTopToolsAtom);
