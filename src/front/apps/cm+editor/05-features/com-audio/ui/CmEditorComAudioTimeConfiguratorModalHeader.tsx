import { ModalHeader } from '#shared/ui/modal';
import { CmEditorComAudioTimeConfiguratorModalState } from '../model/TimeConfiguratorModal.model';
import { CmEditorComAudioTimeConfiguratorModalMenu } from './CmEditorComAudioTimeConfiguratorModalMenu';

interface Props {
  state: CmEditorComAudioTimeConfiguratorModalState;
}

export const CmEditorComAudioTimeConfiguratorModalHeader = ({ state }: Props) => (
  <ModalHeader className="flex w-full justify-between">
    <span className={state.isShortTime ? 'text-xKO' : ''}>{state.title}</span>
    <CmEditorComAudioTimeConfiguratorModalMenu state={state} />
  </ModalHeader>
);
