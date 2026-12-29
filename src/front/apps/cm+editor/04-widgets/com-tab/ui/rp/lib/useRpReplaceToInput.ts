import { useCmEditorRpValidationConfig } from '$cm+editor/shared/api/useCmEditorRpValidationConfig';
import { useAtomValue } from 'atomaric';
import { useEffect, useState } from 'react';
import { CmComTextReplacementRule } from 'shared/api';
import {
  CmComTextReplacementOptions,
  replaceCmComTextReplacementNamedToNumeric,
  replaceCmComTextReplacementNumericToNamed,
  takeCmComTextReplacementBareNumericRefs,
  takeCmComTextReplacementNamedGroups,
} from 'shared/utils/cm/com/textReplacement';
import { cmEditorComTabRpOpenedRuleiAtom } from '../state/atoms';
import { takeCmEditorComTabRpRuleInvalidSymbols } from './invalidSymbols';

export const useCmEditorComTabRpReplaceToInput = (
  rule: CmComTextReplacementRule,
  options: CmComTextReplacementOptions,
  isRegExpError: boolean,
  onChange: (rule: CmComTextReplacementRule) => void,
) => {
  const config = useCmEditorRpValidationConfig(useAtomValue(cmEditorComTabRpOpenedRuleiAtom) != null);
  const namedGroups = takeCmComTextReplacementNamedGroups(options.namedGroups);
  const displayValue = replaceCmComTextReplacementNumericToNamed(rule[1], namedGroups);
  const [value, setValue] = useState(displayValue);
  useEffect(() => setValue(displayValue), [displayValue]);
  const invalidSymbolsState = takeCmEditorComTabRpRuleInvalidSymbols(rule, options, value, config);
  const bareNamedGroupRefs = takeCmComTextReplacementBareNumericRefs(value, namedGroups);
  const save = (nextValue: string) => {
    if (isRegExpError) return;
    onChange([rule[0], replaceCmComTextReplacementNamedToNumeric(nextValue, namedGroups), rule[2]]);
  };

  return {
    value,
    setValue,
    save,
    bareNamedGroupRefs,
    helpText: config?.replaceToHelpText ?? null,
    ...invalidSymbolsState,
  };
};
