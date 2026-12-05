import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { CmComAudioPlayer } from '$cm/ext';
import { CmAudioTail } from 'shared/api';
import { twMerge } from 'tailwind-merge';

export const CmEditorComTabRpTrackRow = ({
  tail,
  isChecked,
  isStale,
  hasPlayer,
  onToggle,
}: {
  tail: CmAudioTail;
  isChecked: boolean;
  isStale: boolean;
  hasPlayer: boolean;
  onToggle: () => void;
}) => (
  <div className={twMerge('flex w-full items-center gap-2', isStale && 'text-xKO')}>
    <div className="relative min-w-0 flex-1">
      {hasPlayer ? <CmComAudioPlayer links={tail} /> : <span className="block truncate">{tail}</span>}
    </div>
    <div className="flex w-6 shrink-0 justify-center">
      <IconCheckbox
        checked={isChecked}
        disabled={isStale && !isChecked}
        onChange={onToggle}
      />
    </div>
  </div>
);
