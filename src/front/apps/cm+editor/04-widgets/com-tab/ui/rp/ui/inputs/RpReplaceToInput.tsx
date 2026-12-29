import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { useCmEditorComTabRpReplaceToInput } from '../../lib/useRpReplaceToInput';
import { CmEditorComTabRpAllowSymbolsCheckbox } from './RpAllowSymbolsCheckbox';
import { CmEditorComTabRpReplaceToError } from './RpReplaceToError';
import { CmEditorComTabRpReplaceToRow } from './RpReplaceToRow';
import { CmEditorComTabRpBareNamedGroupRefsCaptions } from './RpUnusedNamedGroupsCaptions';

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
  const input = useCmEditorComTabRpReplaceToInput(rule, options, isRegExpError, onChange);

  return (
    <>
      <CmEditorComTabRpReplaceToRow
        value={input.value}
        setValue={input.setValue}
        save={input.save}
        helpText={input.helpText}
      />
      {input.isError && input.invalidSymbols && (
        <CmEditorComTabRpReplaceToError invalidSymbols={input.invalidSymbols} />
      )}
      <CmEditorComTabRpBareNamedGroupRefsCaptions refs={input.bareNamedGroupRefs} />
      {input.isVisible && (
        <CmEditorComTabRpAllowSymbolsCheckbox
          rule={rule}
          options={options}
          isUnnecessary={input.isUnnecessary}
          onChange={onChange}
        />
      )}
    </>
  );
};
