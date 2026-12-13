import { translateBase, translateEditorBase } from '#basis/locale';
import { DropdownMenu } from '#shared/components';
import { useConfirm } from '#shared/ui/modal';
import { cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom } from '$cm+editor/entities/com-audio';
import { cmComEditorAudioMarksEditPacksAtom } from '$cm+editor/shared/state/com';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComAudioTimeConfiguratorModalState } from '../model/TimeConfiguratorModal.model';

interface Props {
  state: CmEditorComAudioTimeConfiguratorModalState;
}

export const CmEditorComAudioTimeConfiguratorDeleteItem = ({ state }: Props) => {
  const confirm = useConfirm();
  const { com, src, time, title } = state;

  return (
    <DropdownMenu.Item
      className="text-xKO"
      onSelect={async () => {
        if (!(await confirm(<>{translateEditorBase(EditorLocaleKey.CmEditorRemovePoint, { t: title })}</>))) return;

        cmComEditorAudioMarksEditPacksAtom.do.removeMark(com.wid, src, time);
        cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom.reset();
      }}
    >
      {translateBase(BaseLocaleKey.Delete)}
    </DropdownMenu.Item>
  );
};
