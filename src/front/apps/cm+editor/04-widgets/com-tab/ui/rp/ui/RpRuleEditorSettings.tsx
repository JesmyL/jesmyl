import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpSimpleTextCheckbox } from './inputs/RpSimpleTextCheckbox';
import { CmEditorComTabRpRuleInputs } from './inputs/RpRuleInputs';
import { CmEditorComTabRpTracksList } from './inputs/RpTracksList';

export const CmEditorComTabRpRuleEditorSettings = ({
  ccom,
  rule,
  options,
  onChange,
}: {
  ccom: EditableCom;
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  onChange: (rule: CmComTextReplacementRule) => void;
}) => (
  <>
    <CmEditorComTabRpRuleInputs
      rule={rule}
      options={options}
      onChange={onChange}
    />
    <CmEditorComTabRpSimpleTextCheckbox
      rule={rule}
      options={options}
      onChange={onChange}
    />
    <CmEditorComTabRpTracksList
      ccom={ccom}
      rule={rule}
      options={options}
      onChange={onChange}
    />
  </>
);
