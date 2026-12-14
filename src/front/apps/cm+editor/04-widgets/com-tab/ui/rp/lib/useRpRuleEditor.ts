import { useMemo, useState } from 'react';
import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { makeCmEditorComTabRpOptions } from './parseOptions';
import { takeCmEditorComTabRpRuleLine } from './ruleLine.utils';
import { cmEditorComTabRpEmptyRules } from './rules';
import { useCmEditorComTabRpDraftSync } from './useRpDraftSync';
import { useCmEditorComTabRpPreview } from './useRpPreview';
import { useCmEditorComTabRpRuleOnChange } from './useRpRuleOnChange';

export const useCmEditorComTabRpRuleEditor = (ccom: EditableCom, rulei: number) => {
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const [draft, setDraft] = useState<CmComTextReplacementRule | und>(rules[rulei]);
  useCmEditorComTabRpDraftSync(rules, rulei, setDraft);
  const rule = draft ?? rules[rulei];
  const rawOptions = rule?.[2];
  const options = useMemo(() => makeCmEditorComTabRpOptions(rawOptions ?? ''), [rawOptions]);
  const [tail, setTail] = useState<CmAudioTail | nil>(null);
  const line = takeCmEditorComTabRpRuleLine(typeof options === 'string' ? null : options, tail);
  const { blocks, isError, isLoading } = useCmEditorComTabRpPreview({
    ccom,
    rules,
    rulei,
    isTrack: line.isTrack,
    tail: line.tail,
  });
  const onChange = useCmEditorComTabRpRuleOnChange(ccom, rules, rulei, setDraft);

  return { rules, rule, options, line, setTail, blocks, isError, isLoading, onChange };
};
