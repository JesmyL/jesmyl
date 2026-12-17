import { useCmEditorComTabRpPreviewBlock } from '../lib/useRpPreviewBlock';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';
import { CmEditorComTabRpCulpritRuleButton } from './RpCulpritRuleButton';
import { CmEditorComTabRpPreviewBlockContent } from './RpPreviewBlockContent';
import { CmEditorComTabRpPreviewBlockLastIndexInput } from './RpPreviewBlockLastIndexInput';
import { ICmEditorComTabRpPreviewBlockProps } from './RpPreviewBlock.model';

export const CmEditorComTabRpPreviewBlock = (props: ICmEditorComTabRpPreviewBlockProps) => {
  const { className, highlightLastIndex, isLastIndexExceeded, isLastIndexFocused, setFocusedRawValue } =
    useCmEditorComTabRpPreviewBlock(props);

  return (
    <div
      {...props.ord.me.kind?.takeBlockAttributes(props.ord.me.leadOrd?.me.kind?.key)}
      className={className}
      onClick={props.onClick}
    >
      {props.showLastIndexInput && (
        <CmEditorComTabRpPreviewBlockLastIndexInput
          lastIndex={props.lastIndex ?? 0}
          isExceeded={isLastIndexExceeded}
          isOrphan={!!props.hasOrphanLastIndex}
          onFocusValueChange={setFocusedRawValue}
          onLastIndexChange={props.onLastIndexChange}
        />
      )}
      <CmEditorComTabRpPreviewBlockContent
        {...props}
        hasNoChanges={props.hasNoChanges}
        state={props.state}
        underlineChanges={props.state === CmEditorComTabRpPreviewState.Text}
        highlightLastIndex={highlightLastIndex}
        isLastIndexFocused={isLastIndexFocused}
      />
      {props.culpritRuleis?.map(rulei => (
        <CmEditorComTabRpCulpritRuleButton
          key={rulei}
          rulei={rulei}
        />
      ))}
    </div>
  );
};
