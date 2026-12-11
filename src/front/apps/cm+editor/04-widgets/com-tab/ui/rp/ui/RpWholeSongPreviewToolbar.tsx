import { CmComRpOptionStatus } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmEditorComTabRpOption } from '../lib/option.model';
import { CmEditorComTabRpToolbarTrackSelector } from './RpToolbarTrackSelector';

export const CmEditorComTabRpWholeSongPreviewToolbar = ({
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
  <div className="flex flex-wrap gap-2">
    <CmEditorComTabRpToolbarTrackSelector
      statuses={statuses}
      option={option}
      onOptionChange={onOptionChange}
      isToggleDisabled={isToggleDisabled}
    />
  </div>
);
