import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';
import { CmEditorComTabTextBlockItem } from './TextBlockItem';

export const CmEditorComTabTextBlocksItems = ({
  ccom,
  texts,
  isDisabled,
  previewBlocks,
  showChords,
  state,
}: {
  ccom: EditableCom;
  texts: string[];
  isDisabled: boolean;
  previewBlocks: CmComRpPreviewBlock[];
  showChords: boolean;
  state: CmEditorComTabRpPreviewState;
}) => (
  <>
    {texts.map((text, texti) => (
      <CmEditorComTabTextBlockItem
        key={texti}
        ccom={ccom}
        text={text}
        texti={texti}
        isDisabled={isDisabled}
        previewBlocks={previewBlocks}
        showChords={showChords}
        state={state}
      />
    ))}
  </>
);
