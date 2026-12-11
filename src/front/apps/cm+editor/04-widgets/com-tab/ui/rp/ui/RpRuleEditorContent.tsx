import { useCmEditorComTabRpPreviewState } from '../lib/useRpPreviewState';
import { CmEditorComTabRpBottomButtons } from './RpRuleBottomButtons';
import { CmEditorComTabRpLineSelector } from './RpLineSelector';
import { CmEditorComTabRpRuleDiffPreview } from './RpRuleDiffPreview';
import { ICmEditorComTabRpRuleEditorContentProps } from './RpRuleEditorContent.model';
import { CmEditorComTabRpRuleEditorSettings } from './RpRuleEditorSettings';
import { CmEditorComTabRpPreviewStateToggle } from './RpPreviewStateToggle';

export const CmEditorComTabRpRuleEditorContent = (props: ICmEditorComTabRpRuleEditorContentProps) => {
  const { ccom, rules, rulei, rule, isTrack, blocks, previewBlocks, hasBlockingErrors, onChange } = props;
  const { state } = useCmEditorComTabRpPreviewState();

  return (
    <div className="flex custom-align-items w-full flex-col gap-3 pb-20 text-left">
      <CmEditorComTabRpLineSelector rules={rules} />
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
        showChords={!isTrack}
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
