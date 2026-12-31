import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditorHiddenBlockClassName } from '$cm+editor/shared/lib/consts';
import { cmEditorShowHiddenBlocksAtom } from '$cm+editor/shared/state/atoms';
import { TheCmCom, useCmComPinchFontSize } from '$cm/ext';
import { useAtomValue } from 'atomaric';

export const CmEditorComTabWatch = ({ ccom }: { ccom: EditableCom }) => {
  const { fontSize, ref } = useCmComPinchFontSize();
  const isShowHiddenBlocks = useAtomValue(cmEditorShowHiddenBlocksAtom);

  return (
    <TheCmCom
      comw={ccom.wid}
      chordVisibleVariant={ChordVisibleVariant.Maximal}
      isMiniAnchor={false}
      listRef={ref}
      fontSize={fontSize}
      showInvisibles={isShowHiddenBlocks}
      hiddenClassName={cmEditorHiddenBlockClassName}
    />
  );
};
