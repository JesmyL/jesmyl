import { Button, DropdownMenu } from '#shared/components';
import { checkIsArray } from 'shared/utils/checkIs';
import { CmEditorComAudioTimeConfiguratorModalState } from '../model/TimeConfiguratorModal.model';
import { CmEditorComAudioTimeConfiguratorDeleteItem } from './CmEditorComAudioTimeConfiguratorDeleteItem';
import { CmEditorComAudioTimeConfiguratorPinItem } from './CmEditorComAudioTimeConfiguratorPinItem';
import { CmEditorComAudioTimeConfiguratorPlaceholderItem } from './CmEditorComAudioTimeConfiguratorPlaceholderItem';
import { CmEditorComAudioTimeConfiguratorRenameItem } from './CmEditorComAudioTimeConfiguratorRenameItem';
import { CmEditorComAudioTimeConfiguratorRepeatGroup } from './CmEditorComAudioTimeConfiguratorRepeatGroup';

interface Props {
  state: CmEditorComAudioTimeConfiguratorModalState;
}

export const CmEditorComAudioTimeConfiguratorModalMenu = ({ state }: Props) => (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild>
      <Button icon="MoreVerticalCircle01" />
    </DropdownMenu.Trigger>
    <DropdownMenu.Content
      align="end"
      sideOffset={6}
      className="w-56"
    >
      <CmEditorComAudioTimeConfiguratorRenameItem state={state} />
      {(checkIsArray(state.selector) || !state.selector) && <CmEditorComAudioTimeConfiguratorPinItem state={state} />}
      <CmEditorComAudioTimeConfiguratorDeleteItem state={state} />
      {state.tupleSelector && !state.isPhantom && <CmEditorComAudioTimeConfiguratorPlaceholderItem state={state} />}
      {state.tupleSelector && (
        <>
          <DropdownMenu.Separator />
          <CmEditorComAudioTimeConfiguratorRepeatGroup state={state} />
        </>
      )}
    </DropdownMenu.Content>
  </DropdownMenu.Root>
);
