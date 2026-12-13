import { translateEditorBase } from '#basis/locale';
import { DropdownMenu } from '#shared/components';
import { cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom } from '$cm+editor/entities/com-audio';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComAudioTimeConfiguratorModalState } from '../model/TimeConfiguratorModal.model';

interface Props {
  state: CmEditorComAudioTimeConfiguratorModalState;
}

export const CmEditorComAudioTimeConfiguratorPinItem = ({ state }: Props) => {
  const { time, pinTimeAtom } = state;

  return (
    <DropdownMenu.Item
      onSelect={() => {
        cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom.reset();
        pinTimeAtom.set(time);
      }}
    >
      {translateEditorBase(EditorLocaleKey.CmEditorPinMark)}
    </DropdownMenu.Item>
  );
};
