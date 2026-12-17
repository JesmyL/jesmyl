import { makeCmEditorComTabRpPreviewSegmentLines } from '../lib/splitSegmentsByLine';
import { ICmEditorComTabRpPreviewBlockProps } from './RpPreviewBlock.model';
import { CmEditorComTabRpPreviewBlockError } from './RpPreviewBlockError';
import { CmEditorComTabRpPreviewLine } from './RpPreviewLine';

export const CmEditorComTabRpPreviewBlockContent = ({
  block,
  ord,
  ordi,
  showChords,
  hasNoChanges,
  state,
  underlineChanges,
  highlightLastIndex,
  isLastIndexFocused,
}: ICmEditorComTabRpPreviewBlockProps) => (
  <>
    {block.header ? (
      <div className="styled-header">{block.header}</div>
    ) : (
      !ord.me.kind?.isHeaderNoneForce && <div className="styled-header empty" />
    )}
    {makeCmEditorComTabRpPreviewSegmentLines(block.segments).map(({ segments: line, baseOffset }, linei) => (
      <CmEditorComTabRpPreviewLine
        key={linei}
        line={line}
        ord={ord}
        ordi={ordi}
        linei={linei}
        showChords={showChords}
        state={state}
        underlineChanges={underlineChanges}
        baseOffset={baseOffset}
        highlightLastIndex={highlightLastIndex}
        isLastIndexFocused={isLastIndexFocused}
      />
    ))}
    <CmEditorComTabRpPreviewBlockError
      errors={block.errors}
      hasNoChanges={hasNoChanges}
    />
  </>
);
