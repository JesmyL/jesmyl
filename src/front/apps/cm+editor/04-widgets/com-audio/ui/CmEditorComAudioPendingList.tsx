import { TheIconLoading } from '#shared/ui/the-icon/IconLoading';
import { cmEditorComAudioInitAtoms, cmEditorComAudioPendingUploadsAtom } from '$cm+editor/entities/com-audio';
import { useAtomValue } from 'atomaric';

export const CmEditorComAudioPendingList = () => {
  cmEditorComAudioInitAtoms();
  const pendingUploads = useAtomValue(cmEditorComAudioPendingUploadsAtom);

  return (
    <>
      {pendingUploads.map(pending => (
        <div
          key={pending.id}
          className="com-audio-track flex gap-2 my-2 w-full items-center"
        >
          <TheIconLoading />
          <span className="truncate">{pending.name}</span>
        </div>
      ))}
    </>
  );
};
