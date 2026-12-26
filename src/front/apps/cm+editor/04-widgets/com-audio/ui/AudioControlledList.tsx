import { CmAudioSrc } from 'shared/api';
import { useCmEditorComAudioTracksInProcess } from '../lib/useCmEditorComAudioTracksInProcess';
import { CmEditorComAudioTrackRow } from './CmEditorComAudioTrackRow';

interface Props {
  srcs: CmAudioSrc[];
  onToggle: (link: CmAudioSrc, isLocal: boolean) => Promise<unknown>;
  icon: KnownStameskaIconName;
  isCanDelete?: boolean;
  isTrashOnLocal?: boolean;
}

export const CmEditorComAudioControlledList = ({ srcs, onToggle, icon, isCanDelete, isTrashOnLocal }: Props) => {
  const { tracksInProcess, toggle } = useCmEditorComAudioTracksInProcess();

  return (
    <>
      {srcs.map(src => (
        <CmEditorComAudioTrackRow
          key={src}
          src={src}
          icon={icon}
          isCanDelete={isCanDelete}
          isTrashOnLocal={isTrashOnLocal}
          isInProcess={tracksInProcess.includes(src)}
          onToggle={isLocal => toggle(src, () => onToggle(src, isLocal))}
        />
      ))}
    </>
  );
};
