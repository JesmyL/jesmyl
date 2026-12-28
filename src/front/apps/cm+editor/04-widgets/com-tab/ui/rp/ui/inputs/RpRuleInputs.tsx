import { translateEditorBase } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { useCmEditorComTabRpRuleInputs } from '../../lib/useRpRuleInputs';
import { CmEditorComTabRpRegExpError } from './RpRegExpError';
import { CmEditorComTabRpRegExpFlagsDropdown } from './RpRegExpFlagsDropdown';
import { CmEditorComTabRpReplaceToInput } from './RpReplaceToInput';

export const CmEditorComTabRpRuleInputs = ({
  rule,
  options,
  onChange,
}: {
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  onChange: (rule: CmComTextReplacementRule) => void;
}) => {
  const { defaultPattern, flags, error, setPattern, onPatternChanged, onFlagToggle } = useCmEditorComTabRpRuleInputs(
    rule,
    onChange,
  );

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-end gap-1">
        <div className="min-w-0 grow">
          <TextInput
            label={translateEditorBase(EditorLocaleKey.CmRpRegExp)}
            defaultValue={defaultPattern}
            onInput={setPattern}
            onChanged={onPatternChanged}
          />
        </div>
        <CmEditorComTabRpRegExpFlagsDropdown
          flags={flags}
          onToggle={onFlagToggle}
        />
      </div>
      {error && <CmEditorComTabRpRegExpError error={error} />}
      <CmEditorComTabRpReplaceToInput
        rule={rule}
        options={options}
        isRegExpError={error !== null}
        onChange={onChange}
      />
    </div>
  );
};
