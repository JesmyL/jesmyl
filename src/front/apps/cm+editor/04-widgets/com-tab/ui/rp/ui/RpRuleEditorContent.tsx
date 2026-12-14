import { useCmEditorComTabRpPreviewState } from '../lib/useRpPreviewState';
import { CmEditorComTabRpBottomButtons } from './RpRuleBottomButtons';
import { CmEditorComTabRpRuleDiffPreview } from './RpRuleDiffPreview';
import { ICmEditorComTabRpRuleEditorContentProps } from './RpRuleEditorContent.model';
import { CmEditorComTabRpRuleEditorSettings } from './RpRuleEditorSettings';
import { CmEditorComTabRpRuleLineSelector } from './RpRuleLineSelector';
import { CmEditorComTabRpPreviewStateToggle } from './RpPreviewStateToggle';

export const CmEditorComTabRpRuleEditorContent = (props: ICmEditorComTabRpRuleEditorContentProps) => {
  const { ccom, rules, rulei, rule, line, onSelectTail, blocks, previewBlocks, hasBlockingErrors, onChange } = props;
  const { state } = useCmEditorComTabRpPreviewState();

  return (
    <div className="flex custom-align-items w-full flex-col gap-3 pb-20 text-left">
      <CmEditorComTabRpRuleLineSelector
        options={props.options}
        line={line}
        onSelectTail={onSelectTail}
      />
      <CmEditorComTabRpRuleEditorSettings
        ccom={ccom}
        rule={rule}
        options={props.options}
        onChange={onChange}
      />
      <CmEditorComTabRpPreviewStateToggle />
      <CmEditorComTabRpRuleDiffPreview
        ccom={ccom}
        blocks={blocks}
        previewBlocks={previewBlocks}
        showChords={!line.isTrack}
        state={state}
        rule={rule}
        options={props.options}
        rulei={rulei}
        onChange={onChange}
      />
      <CmEditorComTabRpBottomButtons
        ccom={ccom}
        rules={rules}
        rulei={rulei}
        rule={rule}
        options={props.options}
        hasBlockingErrors={hasBlockingErrors}
        onChange={onChange}
      />
    </div>
  );
};
