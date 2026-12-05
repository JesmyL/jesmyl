import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditorComTextsEditsHistoryAtom } from '$cm+editor/shared/state/atoms';
import { CmEditorComTabTextBlockPrevValueUpdateModal } from './TextBlockPrevValueHistory';

export const CmEditorComTabTextBlocksHistoryModal = ({ ccom }: { ccom: EditableCom }) => (
  <CmEditorComTabTextBlockPrevValueUpdateModal
    historyAtom={cmEditorComTextsEditsHistoryAtom}
    comw={ccom.wid}
    onPaste={(value, texti) => ccom.changeTextBlock(texti, value)}
    texts={ccom.texts}
  />
);
