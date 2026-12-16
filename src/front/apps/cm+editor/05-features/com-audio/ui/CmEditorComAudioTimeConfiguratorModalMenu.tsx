import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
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
  const checkAccess = useCheckUserAccessRights();
  const isCanUpdate = checkAccess(AccessRightRule.CmComAudioMarks, CRUDOperation.U);
  const isCanDelete = checkAccess(AccessRightRule.CmComAudioMarks, CRUDOperation.D);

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
