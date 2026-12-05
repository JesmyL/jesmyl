import { translateEditorBase } from '#basis/locale';
import { useMemo, useState } from 'react';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { cmEditorComTabRpEmptyRules, isCmEditorComTabRpTrackOnlyScope } from '../lib/rules';
import { isCmEditorComTabRpTrackScope } from '../lib/rules';
import { makeCmEditorComTabRpOptions } from '../lib/parseOptions';
import { useCmEditorComTabRpPreview } from '../lib/useRpPreview';
import { useCmEditorComTabRpRuleOnChange } from '../lib/useRpRuleOnChange';
import { useCmEditorComTabRpDisabledRuleBlockingState } from '../lib/useRpDisabledRuleBlockingState';
import { useCmEditorComTabRpDraftSync } from '../lib/useRpDraftSync';
import { ICmEditorComTabRpRuleEditorProps } from './RpRuleEditor.model';
import { CmEditorComTabRpRuleEditorContent } from './RpRuleEditorContent';
import { CmEditorComTabRpRuleDisabledLabel } from './RpRuleDisabledLabel';

export const CmEditorComTabRpRuleEditor = ({ ccom, rulei, previewBlocks }: ICmEditorComTabRpRuleEditorProps) => {
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const [draft, setDraft] = useState<CmComTextReplacementRule | und>(rules[rulei]);
  useCmEditorComTabRpDraftSync(rules, rulei, setDraft);
  const rule = draft ?? rules[rulei];
  const rawOptions = rule?.[2];
  const options = useMemo(() => makeCmEditorComTabRpOptions(rawOptions ?? ''), [rawOptions]);
  const isTrack = typeof options === 'string' ? false : isCmEditorComTabRpTrackOnlyScope(options.scope);
  const { blocks, isError, isLoading } = useCmEditorComTabRpPreview({ ccom, rules, rulei, isTrack, tail: null });
  const onChange = useCmEditorComTabRpRuleOnChange(ccom, rules, rulei, setDraft);
  const toastArgs = { ccom, rules, rulei, rule, options, blocks, isError, isLoading, onChange };
  const { hasBlockingErrors } = useCmEditorComTabRpDisabledRuleBlockingState(toastArgs);
  if (!rule) return null;
  if (typeof options === 'string') return <div className="text-xKO">{options}</div>;

  return (
    <>
      {options.disabled && <CmEditorComTabRpRuleDisabledLabel hasBlockingErrors={hasBlockingErrors} />}
      {isError && <div className="text-xKO">{translateEditorBase(EditorLocaleKey.CmRpPreviewError)}</div>}
      <CmEditorComTabRpRuleEditorContent
        ccom={ccom}
        rules={rules}
        rulei={rulei}
        rule={rule}
        options={options}
        isTrack={isTrack}
        showTracks={isCmEditorComTabRpTrackScope(options.scope) || options.tails.length > 0}
        blocks={blocks}
        previewBlocks={previewBlocks}
        hasBlockingErrors={hasBlockingErrors}
        onChange={onChange}
      />
    </>
  );
};
