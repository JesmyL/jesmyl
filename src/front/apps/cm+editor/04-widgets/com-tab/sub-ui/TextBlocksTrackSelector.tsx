import { translateBase, translateEditorBase } from '#basis/locale';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { CmAudioTail } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComTabTextBlocksTrackSelector = ({
  tails,
  tail,
  onTailChange,
}: {
  tails: CmAudioTail[];
  tail: CmAudioTail | nil;
  onTailChange: (tail: CmAudioTail | nil) => void;
}) => {
  if (!tails.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <Dropdown
        label={translateEditorBase(EditorLocaleKey.CmRpTracks)}
        id={tail}
        undTitle={translateBase(BaseLocaleKey.ConfigNotSelected)}
        items={tails.map(item => ({ id: item, title: item }))}
        onSelectId={id => onTailChange(id ?? null)}
      />
    </div>
  );
};
