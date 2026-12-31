import { translateEditorBase } from '#basis/locale';
import { CmComTool } from '$cm/entities/com-tool';
import { cmEditorShowHiddenBlocksAtom } from '$cm+editor/shared/state/atoms';
import { useAtomValue } from 'atomaric';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { toast } from 'sonner';
import { cmEditorComToolTitles } from '../lib/toolTitles';

export const CmEditorComToolShowHiddenBlocks = () => {
  const isShowHiddenBlocks = useAtomValue(cmEditorShowHiddenBlocksAtom);

  return (
    <CmComTool
      title={cmEditorComToolTitles[CmEditorComToolName.ShowHiddenBlocks]()}
      icon={isShowHiddenBlocks ? 'View' : 'ViewOff'}
      onClick={() => {
        const next = !isShowHiddenBlocks;

        cmEditorShowHiddenBlocksAtom.set(next);
        toast(
          translateEditorBase(
            next ? EditorLocaleKey.CmEditorShowHiddenBlocksShown : EditorLocaleKey.CmEditorShowHiddenBlocksHidden,
          ),
        );
      }}
    />
  );
};
