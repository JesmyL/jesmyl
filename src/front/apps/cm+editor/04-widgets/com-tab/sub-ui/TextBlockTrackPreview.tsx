import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { takeCmEditorComTabRpFinalText } from '../ui/rp/lib/finalText';
import { checkCmEditorComTabRpBlockHasNoChanges } from '../ui/rp/lib/hasNoChanges';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';
import { CmEditorComTabRpPreviewBlockContent } from '../ui/rp/ui/RpPreviewBlockContent';

export const CmEditorComTabTextBlockTrackPreview = ({
  ccom,
  texti,
  blocks,
}: {
  ccom: EditableCom;
  texti: number;
  blocks: CmComRpPreviewBlock[];
}) => {
  const orders = ccom.orders ?? [];
  const previewBlock = blocks.find(({ ordw, segments }) => {
    const ord = orders.find(ord => ord.wid === ordw);

    return ord?.texti === texti && !checkCmEditorComTabRpBlockHasNoChanges(segments, true);
  });
  if (!previewBlock) return null;

  const ordi = orders.findIndex(ord => ord.wid === previewBlock.ordw);
  const ord = orders[ordi];
  if (!ord) return null;

  const finalText = takeCmEditorComTabRpFinalText(previewBlock.segments);

  return (
    <div
      {...ord.me.kind?.takeBlockAttributes(ord.me.leadOrd?.me.kind?.key)}
      className="composition-block styled-block text-left mb-3 chorded-block"
    >
      <CmEditorComTabRpPreviewBlockContent
        block={{
          ...previewBlock,
          segments: [{ kind: CmComRpPreviewSegmentKind.Equal, text: finalText, isPrev: false }],
          errors: [],
        }}
        ord={ord}
        ordi={ordi}
        showChords
        state={CmEditorComTabRpPreviewState.Text}
      />
    </div>
  );
};
