import { translateEditorBase } from '#basis/locale';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { CmAudioTail } from 'shared/api';
import { CmComRpOptionStatus } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpOption } from '../lib/option.model';
import { takeCmEditorComTabRpOptionItems } from '../lib/option.utils';
import { CmEditorComTabRpPreviewStateToggle } from './RpPreviewStateToggle';

export const CmEditorComTabRpToolbarTrackSelector = ({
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
  <div className="flex items-center gap-2">
    <Dropdown<CmAudioTail | nil>
      label={translateEditorBase(EditorLocaleKey.CmRpTracks)}
      id={option?.tail}
      items={takeCmEditorComTabRpOptionItems(statuses)}
      onSelectId={tail => onOptionChange({ tail })}
    />
    <CmEditorComTabRpPreviewStateToggle disabled={isToggleDisabled} />
  </div>
);
