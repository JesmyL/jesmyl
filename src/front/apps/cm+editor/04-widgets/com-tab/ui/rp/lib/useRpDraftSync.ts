import { CmComTextReplacementRule } from 'shared/api';
import { Dispatch, SetStateAction, useEffect } from 'react';

export const useCmEditorComTabRpDraftSync = (
  rules: CmComTextReplacementRule[],
  rulei: number,
  setDraft: Dispatch<SetStateAction<CmComTextReplacementRule | und>>,
) => {
  useEffect(() => {
    setDraft(rules[rulei]);
  }, [rules, rulei, setDraft]);
};
