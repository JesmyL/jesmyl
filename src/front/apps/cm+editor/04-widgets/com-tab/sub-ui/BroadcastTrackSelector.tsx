import { translateEditorBase } from '#basis/locale';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { CmAudioTail } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComTabBroadcastTrackSelector = ({
  tails,
  selectableTails,
  tail,
  onTailChange,
}: {
  tails: CmAudioTail[];
  selectableTails: CmAudioTail[];
  tail: CmAudioTail | nil;
  onTailChange: (tail: CmAudioTail) => void;
}) => {
  if (tails.length < 2) return null;

  return (
    <Dropdown
      label={translateEditorBase(EditorLocaleKey.CmRpTracks)}
      id={tail}
      items={tails.map(item => ({ id: item, title: item, disabled: !selectableTails.includes(item) }))}
      onSelectId={onTailChange}
    />
  );
};
