import { translateEditorBase } from '#basis/locale';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { CmAudioTail } from 'shared/api';
import { CmComRpOptionStatus } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpOption } from '../ui/rp/lib/option.model';
import { takeCmEditorComTabRpOptionItems } from '../ui/rp/lib/option.utils';
import { CmEditorComTabRpPreviewStateToggle } from '../ui/rp/ui/RpPreviewStateToggle';

export const CmEditorComTabTextBlocksTrackSelector = ({
  statuses,
  option,
  onOptionChange,
  isToggleDisabled,
}: {
  statuses: CmComRpOptionStatus[];
  option: CmEditorComTabRpOption | nil;
  onOptionChange: (option: CmEditorComTabRpOption) => void;
  isToggleDisabled: boolean;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <Dropdown<CmAudioTail | nil>
      label={translateEditorBase(EditorLocaleKey.CmRpTracks)}
      id={option?.tail}
      items={takeCmEditorComTabRpOptionItems(statuses)}
      onSelectId={id => onOptionChange({ tail: id })}
    />
    <CmEditorComTabRpPreviewStateToggle disabled={isToggleDisabled} />
  </div>
);
