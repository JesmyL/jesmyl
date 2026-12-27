import { translateEditorBase } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { takeCmEditorComTabRpRuleInvalidSymbols } from '../../lib/invalidSymbols';
import { CmEditorComTabRpAllowSymbolsCheckbox } from './RpAllowSymbolsCheckbox';
import { CmEditorComTabRpReplaceToError } from './RpReplaceToError';

export const CmEditorComTabRpReplaceToInput = ({
  rule,
  options,
  isRegExpError,
  onChange,
}: {
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  isRegExpError: boolean;
  onChange: (rule: CmComTextReplacementRule) => void;
}) => {
  const { invalidSymbols, isError, isVisible, isUnnecessary } = takeCmEditorComTabRpRuleInvalidSymbols(rule, options);

  return (
    <>
      <TextInput
        label={translateEditorBase(EditorLocaleKey.CmRpReplaceTo)}
        defaultValue={rule[1]}
        onChanged={value => {
          if (isRegExpError) return;
          onChange([rule[0], value, rule[2]]);
        }}
      />
      {isError && invalidSymbols && <CmEditorComTabRpReplaceToError invalidSymbols={invalidSymbols} />}
      {isVisible && (
        <CmEditorComTabRpAllowSymbolsCheckbox
          rule={rule}
          options={options}
          isUnnecessary={isUnnecessary}
          onChange={onChange}
        />
      )}
    </>
  );
};
