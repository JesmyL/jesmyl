import { translateEditorBase } from '#basis/locale';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { takeCmEditorComTabRpLineItems } from '../lib/lineItems.utils';
import { useCmEditorComTabRpLine } from '../lib/useRpLine';

export const CmEditorComTabRpLineSelector = ({ rules }: { rules: CmComTextReplacementRule[] }) => {
  const { showSelector, line, tails, setTail } = useCmEditorComTabRpLine(rules);

  if (!showSelector) return null;

  return (
    <Dropdown<CmAudioTail | nil>
      label={translateEditorBase(EditorLocaleKey.CmRpTracks)}
      id={line.isTrack ? line.tail : null}
      items={takeCmEditorComTabRpLineItems(tails)}
      onSelectId={setTail}
    />
  );
};
