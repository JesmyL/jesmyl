import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { useCallback } from 'react';
import { CmComTextReplacementRule } from 'shared/api';
import { makeCmEditorComTabRpReplacedRule } from './rules';
import { makeCmEditorComTabRpSaveRules } from './persist';

export const useCmEditorComTabRpRuleOnChange = (
  ccom: EditableCom,
  rules: CmComTextReplacementRule[],
  rulei: number,
  setDraft: (rule: CmComTextReplacementRule) => void,
) =>
  useCallback(
    (nextRule: CmComTextReplacementRule) => {
      setDraft(nextRule);
      makeCmEditorComTabRpSaveRules(ccom, makeCmEditorComTabRpReplacedRule(rules, rulei, nextRule));
    },
    [ccom, rules, rulei, setDraft],
  );
