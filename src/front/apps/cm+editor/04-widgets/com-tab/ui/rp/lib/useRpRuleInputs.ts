import { translateEditorBase } from '#basis/locale';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { StrRegExpFlag } from 'regexpert';
import { useState } from 'react';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import {
  buildCmComTextReplacementRegExp,
  makeCmComTextReplacementRegExp,
  orderCmComTextReplacementRegExpFlags,
  splitCmComTextReplacementRegExp,
} from 'shared/utils/cm/com/textReplacement';
import { toast } from 'sonner';

export const useCmEditorComTabRpRuleInputs = (
  rule: CmComTextReplacementRule,
  onChange: (rule: CmComTextReplacementRule) => void,
) => {
  const { pattern: defaultPattern, flags: rawFlags } = splitCmComTextReplacementRegExp(rule[0]);
  const flags = orderCmComTextReplacementRegExpFlags(rawFlags);
  const [pattern, setPattern] = useState(defaultPattern);
  const error = makeCmComTextReplacementRegExp(buildCmComTextReplacementRegExp(pattern, flags)).error;

  const save = (nextPattern: string, nextFlags: string) => {
    const { reg } = makeCmComTextReplacementRegExp(buildCmComTextReplacementRegExp(nextPattern, nextFlags));
    if (reg) onChange([reg, rule[1], rule[2]]);
  };

  return {
    defaultPattern,
    flags,
    error,
    setPattern,
    onPatternChanged: (value: string) => save(value, flags),
    onFlagToggle: (flag: StrRegExpFlag) => {
      if (flag === 'd') {
        toast(translateEditorBase(EditorLocaleKey.CmRpRegExpFlagUnavailable), makeToastKOMoodConfig());
        return;
      }

      const isSelect = !flags.includes(flag);
      const conflictFlag = flag === 'u' ? 'v' : flag === 'v' ? 'u' : null;

      if (isSelect && conflictFlag && flags.includes(conflictFlag)) {
        toast(translateEditorBase(EditorLocaleKey.CmRpRegExpFlagsUVConflict), makeToastKOMoodConfig());
        return;
      }

      save(defaultPattern, isSelect ? flags + flag : flags.replace(flag, ''));
    },
  };
};
