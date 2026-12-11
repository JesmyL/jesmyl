import { makeCmEditorComTabRpSegmentsLines } from '../lib/splitSegmentsByLine';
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
}: ICmEditorComTabRpPreviewBlockProps) => (
  <>
    {block.header ? (
      <div className="styled-header">{block.header}</div>
    ) : (
      !ord.me.kind?.isHeaderNoneForce && <div className="styled-header empty" />
    )}
    {makeCmEditorComTabRpSegmentsLines(block.segments).map((line, linei) => (
      <CmEditorComTabRpPreviewLine
        key={linei}
        line={line}
        ord={ord}
        ordi={ordi}
        linei={linei}
        showChords={showChords}
        state={state}
        underlineChanges={underlineChanges}
      />
    ))}
    <CmEditorComTabRpPreviewBlockError
      errors={block.errors}
      hasNoChanges={hasNoChanges}
    />
  </>
);
