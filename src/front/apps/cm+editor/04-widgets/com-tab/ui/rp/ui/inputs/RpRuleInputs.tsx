import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { useCmEditorComTabRpRuleInputs } from '../../lib/useRpRuleInputs';
import { CmEditorComTabRpRegExpError } from './RpRegExpError';
import { CmEditorComTabRpRegExpRow } from './RpRegExpRow';
import { CmEditorComTabRpRegExpUnusedNamedGroupErrors } from './RpRegExpUnusedNamedGroupErrors';
import { CmEditorComTabRpReplaceToInput } from './RpReplaceToInput';
import { CmEditorComTabRpBareNamedGroupRefsCaptions } from './RpUnusedNamedGroupsCaptions';

export const CmEditorComTabRpRuleInputs = ({
  rule,
  options,
  onChange,
}: {
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  onChange: (rule: CmComTextReplacementRule) => void;
}) => {
  const { pattern, flags, error, bareNumericBackrefs, unusedNamedGroups, setPattern, onPatternChanged, onFlagToggle } =
    useCmEditorComTabRpRuleInputs(rule, options.namedGroups, onChange);
  return (
    <div className="flex flex-col gap-1">
      <CmEditorComTabRpRegExpRow
        pattern={pattern}
        flags={flags}
        setPattern={setPattern}
        onPatternChanged={onPatternChanged}
        onFlagToggle={onFlagToggle}
      />
      {error && <CmEditorComTabRpRegExpError error={error} />}
      <CmEditorComTabRpRegExpUnusedNamedGroupErrors names={unusedNamedGroups} />
      <CmEditorComTabRpBareNamedGroupRefsCaptions refs={bareNumericBackrefs} />
      <CmEditorComTabRpReplaceToInput
        rule={rule}
        options={options}
        isRegExpError={error !== null}
        onChange={onChange}
      />
    </div>
  );
};
