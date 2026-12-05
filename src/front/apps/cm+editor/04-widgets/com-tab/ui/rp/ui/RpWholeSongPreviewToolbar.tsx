import { translateEditorBase } from '#basis/locale';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { CmAudioTail } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpPreviewStateToggle } from './RpPreviewStateToggle';

export const CmEditorComTabRpWholeSongPreviewToolbar = ({
  tails,
  isTrack,
  showModeSelector,
  onIsTrackChange,
  tail,
  onTailChange,
}: {
  tails: CmAudioTail[];
  isTrack: boolean;
  showModeSelector: boolean;
  onIsTrackChange: (isTrack: boolean) => void;
  tail: CmAudioTail | nil;
  onTailChange: (tail: CmAudioTail) => void;
}) => (
  <div className="flex flex-wrap gap-2">
    {showModeSelector && (
      <Dropdown
        id={isTrack ? 1 : 0}
        items={[
          { id: 0, title: translateEditorBase(EditorLocaleKey.CmRpTextMode) },
          { id: 1, title: translateEditorBase(EditorLocaleKey.CmRpTrackTextMode) },
        ]}
        onSelectId={id => onIsTrackChange(id === 1)}
      />
    )}
    {isTrack && tails.length > 0 && (
      <Dropdown
        label={translateEditorBase(EditorLocaleKey.CmRpTracks)}
        id={tail}
        items={tails.map(item => ({ id: item, title: item }))}
        onSelectId={onTailChange}
      />
    )}
    <CmEditorComTabRpPreviewStateToggle />
  </div>
);
