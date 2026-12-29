import { translateEditorBase } from '#basis/locale';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { StrRegExpFlag } from 'regexpert';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { toast } from 'sonner';
import { makeCmEditorComTabRpRegExpRuleWithFlags } from './regExpRule';

export const useCmEditorComTabRpRuleFlagToggle =
  (
    rule: CmComTextReplacementRule,
    storedPattern: string,
    flags: string,
    onChange: (rule: CmComTextReplacementRule) => void,
  ) =>
  (flag: StrRegExpFlag) => {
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

    const nextRule = makeCmEditorComTabRpRegExpRuleWithFlags(
      rule,
      storedPattern,
      isSelect ? flags + flag : flags.replace(flag, ''),
    );
    if (nextRule) onChange(nextRule);
  };
