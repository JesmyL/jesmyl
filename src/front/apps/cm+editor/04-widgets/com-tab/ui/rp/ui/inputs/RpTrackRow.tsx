import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { CmComAudioPlayer } from '$cm/ext';
import { CmAudioTail } from 'shared/api';

export const CmEditorComTabRpTrackRow = ({
  tail,
  isChecked,
  hasPlayer,
  onToggle,
}: {
  tail: CmAudioTail;
  isChecked: boolean;
  hasPlayer: boolean;
  onToggle: () => void;
}) => (
  <div className="flex w-full items-center gap-2">
    <div className="relative min-w-0 flex-1">
      {hasPlayer ? <CmComAudioPlayer links={tail} /> : <span className="block truncate">{tail}</span>}
    </div>
    <div className="flex w-6 shrink-0 justify-center">
      <IconCheckbox
        checked={isChecked}
        onChange={onToggle}
      />
    </div>
  </div>
);
