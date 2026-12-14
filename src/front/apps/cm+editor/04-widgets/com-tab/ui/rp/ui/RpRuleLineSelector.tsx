import { translateEditorBase } from '#basis/locale';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { CmAudioTail } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpLine } from '../lib/option.model';
import { takeCmEditorComTabRpRuleLineIds } from '../lib/ruleLine.utils';

export const CmEditorComTabRpRuleLineSelector = ({
  options,
  line,
  onSelectTail,
}: {
  options: CmComTextReplacementOptions;
  line: CmEditorComTabRpLine;
  onSelectTail: (tail: CmAudioTail | nil) => void;
}) => {
  const lineIds = takeCmEditorComTabRpRuleLineIds(options);

  if (lineIds.length < 2) return null;

  return (
    <Dropdown<CmAudioTail | nil>
      label={translateEditorBase(EditorLocaleKey.CmRpTracks)}
      id={line.isTrack ? line.tail : null}
      items={lineIds.map(id => ({ id, title: id ?? translateEditorBase(EditorLocaleKey.CmRpMainLine) }))}
      onSelectId={onSelectTail}
    />
  );
};
