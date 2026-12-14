import { translateEditorBase } from '#basis/locale';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { useCmEditorComTabRpDisabledRuleBlockingState } from '../lib/useRpDisabledRuleBlockingState';
import { useCmEditorComTabRpRuleEditor } from '../lib/useRpRuleEditor';
import { ICmEditorComTabRpRuleEditorProps } from './RpRuleEditor.model';
import { CmEditorComTabRpRuleEditorContent } from './RpRuleEditorContent';
import { CmEditorComTabRpRuleDisabledLabel } from './RpRuleDisabledLabel';

export const CmEditorComTabRpRuleEditor = ({ ccom, rulei, previewBlocks }: ICmEditorComTabRpRuleEditorProps) => {
  const { rules, rule, options, line, setTail, blocks, isError, isLoading, onChange } = useCmEditorComTabRpRuleEditor(
    ccom,
    rulei,
  );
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
        line={line}
        onSelectTail={setTail}
        blocks={blocks}
        previewBlocks={previewBlocks}
        hasBlockingErrors={hasBlockingErrors}
        onChange={onChange}
      />
    </>
  );
};
