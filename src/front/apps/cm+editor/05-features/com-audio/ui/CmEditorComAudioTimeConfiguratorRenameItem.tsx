import { translateEditorBase } from '#basis/locale';
import { DropdownMenu } from '#shared/components';
import { usePrompt } from '#shared/ui/modal';
import { cmComEditorAudioMarksEditPacksAtom } from '$cm+editor/shared/state/com';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { checkIsArray, checkIsNil } from 'shared/utils/checkIs';
import { CmEditorComAudioTimeConfiguratorModalState } from '../model/TimeConfiguratorModal.model';

interface Props {
  state: CmEditorComAudioTimeConfiguratorModalState;
}

export const CmEditorComAudioTimeConfiguratorRenameItem = ({ state }: Props) => {
  const prompt = usePrompt();
  const { com, src, time, selector, title } = state;

  return (
    <DropdownMenu.Item
      onSelect={async () => {
        const isTuple = checkIsArray(selector);
        const newTitle = await prompt(
          isTuple ? translateEditorBase(EditorLocaleKey.CmEditorRenameUnbinds) : '',
          translateEditorBase(EditorLocaleKey.CmEditorNewValue),
          isTuple ? '' : selector || title,
          { multiline: true },
        );

        if (checkIsNil(newTitle)) return;

        cmComEditorAudioMarksEditPacksAtom.do.renameMark(com.wid, src, time, newTitle);
      }}
    >
      {translateEditorBase(EditorLocaleKey.CmEditorRenameMark)}
    </DropdownMenu.Item>
  );
};
