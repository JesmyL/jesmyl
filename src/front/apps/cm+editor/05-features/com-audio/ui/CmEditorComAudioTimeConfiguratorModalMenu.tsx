import { useCheckUserAccessRightsInScope } from '#basis/lib/useCheckUserAccessRightsInScope';
import { Button, DropdownMenu } from '#shared/components';
import { checkIsArray } from 'shared/utils/checkIs';
import { CmEditorComAudioTimeConfiguratorModalState } from '../model/TimeConfiguratorModal.model';
import { CmEditorComAudioTimeConfiguratorDeleteItem } from './CmEditorComAudioTimeConfiguratorDeleteItem';
import { CmEditorComAudioTimeConfiguratorPinItem } from './CmEditorComAudioTimeConfiguratorPinItem';
import { CmEditorComAudioTimeConfiguratorRenameItem } from './CmEditorComAudioTimeConfiguratorRenameItem';
import { CmEditorComAudioTimeConfiguratorRepeatGroup } from './CmEditorComAudioTimeConfiguratorRepeatGroup';

interface Props {
  state: CmEditorComAudioTimeConfiguratorModalState;
}

export const CmEditorComAudioTimeConfiguratorModalMenu = ({ state }: Props) => {
  const checkAccess = useCheckUserAccessRightsInScope();
  const isCanUpdate = checkAccess('cm', 'COM_AMARK', 'U');
  const isCanDelete = checkAccess('cm', 'COM_AMARK', 'D');

  if (!isCanUpdate && !isCanDelete) return null;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button icon="MoreVerticalCircle01" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content
        align="end"
        sideOffset={6}
        className="w-56"
      >
        {isCanUpdate && <CmEditorComAudioTimeConfiguratorRenameItem state={state} />}
        {isCanUpdate && (checkIsArray(state.selector) || !state.selector) && (
          <CmEditorComAudioTimeConfiguratorPinItem state={state} />
        )}
        {isCanDelete && <CmEditorComAudioTimeConfiguratorDeleteItem state={state} />}
        {isCanUpdate && state.tupleSelector && (
          <>
            <DropdownMenu.Separator />
            <CmEditorComAudioTimeConfiguratorRepeatGroup state={state} />
          </>
        )}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};
