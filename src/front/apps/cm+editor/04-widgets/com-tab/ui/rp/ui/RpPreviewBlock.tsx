import { twMerge } from 'tailwind-merge';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';
import { CmEditorComTabRpCulpritRuleButton } from './RpCulpritRuleButton';
import { ICmEditorComTabRpPreviewBlockProps } from './RpPreviewBlock.model';
import { CmEditorComTabRpPreviewBlockContent } from './RpPreviewBlockContent';

export const CmEditorComTabRpPreviewBlock = ({
  isBound,
  hasNoChanges,
  onClick,
  state,
  ...props
}: ICmEditorComTabRpPreviewBlockProps) => {
  const underlineChanges = state === CmEditorComTabRpPreviewState.Text;

  return (
    <div
      {...props.ord.me.kind?.takeBlockAttributes(props.ord.me.leadOrd?.me.kind?.key)}
      className={twMerge(
        'composition-block styled-block text-left mb-3 border-2 border-transparent relative',
        props.showChords ? 'chorded-block' : 'without-chords',
        onClick && 'pointer',
        isBound === false && 'opacity-50',
        isBound && 'bg-x2',
        (hasNoChanges || !!props.block.errors?.length) && 'border-xKO',
      )}
      onClick={onClick}
    >
      <CmEditorComTabRpPreviewBlockContent
        {...props}
        hasNoChanges={hasNoChanges}
        state={state}
        underlineChanges={underlineChanges}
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
