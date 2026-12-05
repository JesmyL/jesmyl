import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpRuleInputs } from './inputs/RpRuleInputs';
import { CmEditorComTabRpScopeCheckboxes } from './inputs/RpScopeCheckboxes';
import { CmEditorComTabRpTracksList } from './inputs/RpTracksList';

export const CmEditorComTabRpRuleEditorSettings = ({
  ccom,
  rule,
  options,
  showTracks,
  onChange,
}: {
  ccom: EditableCom;
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  showTracks: boolean;
  onChange: (rule: CmComTextReplacementRule) => void;
}) => (
  <>
    <CmEditorComTabRpRuleInputs
      rule={rule}
      onChange={onChange}
    />
    <CmEditorComTabRpScopeCheckboxes
      rule={rule}
      onChange={onChange}
    />
    {showTracks && (
      <CmEditorComTabRpTracksList
        ccom={ccom}
        rule={rule}
        options={options}
        onChange={onChange}
      />
    )}
  </>
);
