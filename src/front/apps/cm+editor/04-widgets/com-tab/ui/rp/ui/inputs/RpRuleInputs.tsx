import { translateEditorBase } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { useCmEditorComTabRpRuleInputs } from '../../lib/useRpRuleInputs';
import { CmEditorComTabRpRegExpError } from './RpRegExpError';
import { CmEditorComTabRpRegExpFlagsDropdown } from './RpRegExpFlagsDropdown';

export const CmEditorComTabRpRuleInputs = ({
  rule,
  onChange,
}: {
  rule: CmComTextReplacementRule;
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
      <TextInput
        label={translateEditorBase(EditorLocaleKey.CmRpReplaceTo)}
        defaultValue={rule[1]}
        onChanged={value => {
          if (error) return;
          onChange([rule[0], value, rule[2]]);
        }}
      />
    </div>
  );
};
