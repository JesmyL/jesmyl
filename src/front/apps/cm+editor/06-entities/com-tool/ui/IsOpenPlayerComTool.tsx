import { translateEditorBase } from '#basis/locale';
import { CmComTool } from '$cm/entities/com-tool';
import { cmEditorComIsOpenPlayerAtom } from '$cm+editor/shared/state/atoms';
import { useAtomValue } from 'atomaric';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { toast } from 'sonner';
import { cmEditorComToolTitles } from '../lib/toolTitles';

export const CmEditorComToolIsOpenPlayer = () => {
  const isOpen = useAtomValue(cmEditorComIsOpenPlayerAtom);

  return (
    <CmComTool
      title={cmEditorComToolTitles[CmEditorComToolName.IsOpenPlayer]()}
      icon="MusicNote03"
      iconKind={isOpen ? 'SolidRounded' : undefined}
      onClick={() => {
        const next = !isOpen;

        cmEditorComIsOpenPlayerAtom.set(next);
        toast(translateEditorBase(next ? EditorLocaleKey.CmEditorPlayerShown : EditorLocaleKey.CmEditorPlayerHidden));
      }}
    />
  );
};
