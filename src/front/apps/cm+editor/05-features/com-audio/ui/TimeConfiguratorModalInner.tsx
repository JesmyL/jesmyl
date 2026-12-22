import { useCmEditorComAudioTimeConfiguratorModalState } from '../lib/useCmEditorComAudioTimeConfiguratorModalState';
import { CmEditorComAudioTimeConfiguratorModalSource } from '../model/TimeConfiguratorModal.model';
import { CmEditorComAudioTimeConfiguratorModalBody } from './CmEditorComAudioTimeConfiguratorModalBody';
import { CmEditorComAudioTimeConfiguratorModalFooter } from './CmEditorComAudioTimeConfiguratorModalFooter';
import { CmEditorComAudioTimeConfiguratorModalHeader } from './CmEditorComAudioTimeConfiguratorModalHeader';

export const CmEditorComAudioMarksRedactorOpenTimeConfiguratorModalInner = (
  props: CmEditorComAudioTimeConfiguratorModalSource,
) => {
  const { state, currentTime, isPause, addMaker, text } = useCmEditorComAudioTimeConfiguratorModalState(props);

  return (
    <>
      <CmEditorComAudioTimeConfiguratorModalHeader state={state} />
      <CmEditorComAudioTimeConfiguratorModalBody
        currentTime={currentTime}
        isPause={isPause}
        addMaker={addMaker}
        text={text}
      />
      <CmEditorComAudioTimeConfiguratorModalFooter
        time={state.time}
        currentTime={currentTime}
        src={state.src}
        comw={state.com.wid}
        selector={state.selector}
      />
    </>
  );
};
