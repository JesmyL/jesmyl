import { translateBase, translateEditorBase } from '#basis/locale';
import { DropdownMenu } from '#shared/components';
import { makeToastKOMoodConfig, useConfirm } from '#shared/ui/modal';
import { cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom } from '$cm+editor/entities/com-audio';
import { cmEditComExternalsClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { cmComEditorAudioMarksEditPacksAtom } from '$cm+editor/shared/state/com';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { checkIsNil } from 'shared/utils/checkIs';
import { toast } from 'sonner';
import { CmEditorComAudioTimeConfiguratorModalState } from '../model/TimeConfiguratorModal.model';

interface Props {
  state: CmEditorComAudioTimeConfiguratorModalState;
}

export const CmEditorComAudioTimeConfiguratorPlaceholderItem = ({ state }: Props) => {
  const confirm = useConfirm();
  const { com, src, time, tupleSelector } = state;

  return (
    <DropdownMenu.Item
      onSelect={async () => {
        if (checkIsNil(tupleSelector)) return;
        if (!(await confirm(<>{translateEditorBase(EditorLocaleKey.CmEditorMakePlaceholder)}</>))) return;

        try {
          await cmEditComExternalsClientTsjrpcMethods.updateAudioMarkPlaceholders({
            comw: com.wid,
            src,
            add: tupleSelector,
          });
        } catch {
          toast(translateBase(BaseLocaleKey.Error), makeToastKOMoodConfig());
          return;
        }

        cmComEditorAudioMarksEditPacksAtom.do.removeMark(com.wid, src, time);
        cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom.reset();
      }}
    >
      {translateEditorBase(EditorLocaleKey.CmEditorMakePlaceholder)}
    </DropdownMenu.Item>
  );
};
