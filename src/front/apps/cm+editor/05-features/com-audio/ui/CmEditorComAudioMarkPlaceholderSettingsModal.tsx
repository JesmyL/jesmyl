import { Modal } from '#shared/ui/modal';
import { cmEditorComAudioMarkPlaceholderSettingsAtom } from '$cm+editor/entities/com-audio';
import { CmAudioSrc, CmComWid } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { checkIsNil } from 'shared/utils/checkIs';
import { CmEditorComAudioMarkPlaceholderSettingsModalInner } from './CmEditorComAudioMarkPlaceholderSettingsModalInner';

interface Props {
  comw: CmComWid;
  src: CmAudioSrc | nil;
  slides: CmBroadcastMonolineSlide[];
}

export const CmEditorComAudioMarkPlaceholderSettingsModal = ({ comw, src, slides }: Props) => {
  if (checkIsNil(src)) return null;

  return (
    <Modal openAtom={cmEditorComAudioMarkPlaceholderSettingsAtom}>
      {strId => (
        <CmEditorComAudioMarkPlaceholderSettingsModalInner
          comw={comw}
          src={src}
          strId={strId}
          slides={slides}
        />
      )}
    </Modal>
  );
};
