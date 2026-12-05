import { translateEditorBase } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { useState } from 'react';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { makeCmComTextReplacementRegExp } from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpRegExpError } from './RpRegExpError';

export const CmEditorComTabRpRuleInputs = ({
  rule,
  onChange,
}: {
  rule: CmComTextReplacementRule;
  onChange: (rule: CmComTextReplacementRule) => void;
}) => {
  const [error, setError] = useState<nil | string>(() => makeCmComTextReplacementRegExp(rule[0]).error);

  return (
    <div className="flex flex-col gap-1">
      <TextInput
        label={translateEditorBase(EditorLocaleKey.CmRpRegExp)}
        defaultValue={rule[0]}
        onInput={value => setError(makeCmComTextReplacementRegExp(value).error)}
        onChanged={value => {
          const { reg, error: regError } = makeCmComTextReplacementRegExp(value);

          setError(regError);
          if (reg) onChange([reg, rule[1], rule[2]]);
        }}
      />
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
