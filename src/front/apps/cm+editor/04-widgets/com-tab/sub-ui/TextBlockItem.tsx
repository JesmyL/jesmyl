import { ICmEditorComTabTextBlockItemProps } from './TextBlockItem.model';
import { CmEditorComTabTextBlockInsertButton } from './TextBlockInsertButton';
import { CmEditorComTabTextBlockItemHeader } from './TextBlockItemHeader';
import { CmEditorComTabTextBlockRedactor } from './TextBlockRedactor';
import { CmEditorComTabTextBlockTrackPreview } from './TextBlockTrackPreview';

export const CmEditorComTabTextBlockItem = ({
  ccom,
  text,
  texti,
  isDisabled,
  previewBlocks,
  showChords,
  state,
}: ICmEditorComTabTextBlockItemProps) => (
  <div className="my-5">
    <CmEditorComTabTextBlockItemHeader
      ccom={ccom}
      text={text}
      texti={texti}
    />
    <CmEditorComTabTextBlockRedactor
      ccom={ccom}
      text={text}
      texti={texti}
      disabled={isDisabled}
    />
    <CmEditorComTabTextBlockTrackPreview
      ccom={ccom}
      texti={texti}
      blocks={previewBlocks}
      showChords={showChords}
      state={state}
    />
    <CmEditorComTabTextBlockInsertButton
      ccom={ccom}
      texti={texti}
    />
  </div>
);
