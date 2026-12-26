import { TheIconLoading } from '#shared/ui/the-icon/IconLoading';
import { CmComAudioPlayer } from '$cm/ext';
import { CmAudioSrc } from 'shared/api';
import { useCmEditorComAudioTailIsLocal } from '../lib/useCmEditorComAudioTailIsLocal';

export const CmEditorComAudioTrackRow = ({
  src,
  icon,
  isCanDelete,
  isTrashOnLocal,
  isInProcess,
  onToggle,
}: {
  src: CmAudioSrc;
  icon: KnownStameskaIconName;
  isCanDelete?: boolean;
  isTrashOnLocal?: boolean;
  isInProcess: boolean;
  onToggle: (isLocal: boolean) => Promise<unknown>;
}) => {
  const isLocal = useCmEditorComAudioTailIsLocal(src, isTrashOnLocal);
  const isTrash = isTrashOnLocal && isLocal;

  return (
    <div className="com-audio-track flex gap-2 my-2 w-full">
      <CmComAudioPlayer links={src} />
      {isCanDelete !== false && (
        <TheIconLoading
          isLoading={isInProcess}
          icon={isTrash ? 'Delete02' : icon}
          className="add-com-audio-button pointer"
          onClick={isInProcess ? undefined : () => onToggle(isLocal)}
        />
      )}
    </div>
  );
};
