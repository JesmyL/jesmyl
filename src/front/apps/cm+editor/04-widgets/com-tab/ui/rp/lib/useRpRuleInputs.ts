import { useEffect, useState } from 'react';
import { CmComTextReplacementRule } from 'shared/api';
import {
  buildCmComTextReplacementRegExp,
  insertCmComTextReplacementNamedGroups,
  makeCmComTextReplacementRegExp,
  orderCmComTextReplacementRegExpFlags,
  parseCmComTextReplacementNamedPattern,
  splitCmComTextReplacementRegExp,
  takeCmComTextReplacementBareNumericBackrefs,
  takeCmComTextReplacementNamedBackrefsError,
  takeCmComTextReplacementNamedGroups,
  takeCmComTextReplacementUnusedNamedGroups,
} from 'shared/utils/cm/com/textReplacement';
import { makeCmEditorComTabRpRegExpRule } from './regExpRule';
import { useCmEditorComTabRpRuleFlagToggle } from './useRpRuleFlagToggle';

export const useCmEditorComTabRpRuleInputs = (
  rule: CmComTextReplacementRule,
  namedGroupsRaw: string | null,
  onChange: (rule: CmComTextReplacementRule) => void,
) => {
  const { pattern: storedPattern, flags: rawFlags } = splitCmComTextReplacementRegExp(rule[0]);
  const flags = orderCmComTextReplacementRegExpFlags(rawFlags);
  const namedGroups = takeCmComTextReplacementNamedGroups(namedGroupsRaw);
  const displayPattern = insertCmComTextReplacementNamedGroups(storedPattern, namedGroups);
  const [pattern, setPattern] = useState(displayPattern);
  useEffect(() => setPattern(displayPattern), [displayPattern]);
  const error =
    makeCmComTextReplacementRegExp(buildCmComTextReplacementRegExp(pattern, flags)).error ??
    takeCmComTextReplacementNamedBackrefsError(pattern, parseCmComTextReplacementNamedPattern(pattern).namedGroups);

  const onPatternChanged = (value: string) => {
    const nextRule = makeCmEditorComTabRpRegExpRule(rule, value, flags);
    if (nextRule) onChange(nextRule);
  };
  const onFlagToggle = useCmEditorComTabRpRuleFlagToggle(rule, storedPattern, flags, onChange);
  const bareNumericBackrefs = takeCmComTextReplacementBareNumericBackrefs(pattern, namedGroups);
  const unusedNamedGroups = takeCmComTextReplacementUnusedNamedGroups(rule[1], namedGroups);
  return {
    pattern,
    flags,
    error,
    bareNumericBackrefs,
    unusedNamedGroups,
    setPattern,
    onPatternChanged,
    onFlagToggle,
  };
};
