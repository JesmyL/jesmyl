import { CmEditorComOrderAddTextableBlockAnchorTitles } from '$cm+editor/features/com-order';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComTabTextBlockItemActions } from './TextBlockItemActions';

export const CmEditorComTabTextBlockItemHeader = ({
  ccom,
  text,
  texti,
}: {
  ccom: EditableCom;
  text: string;
  texti: number;
}) => (
  <div className="flex justify-between">
    <CmEditorComOrderAddTextableBlockAnchorTitles
      texti={texti}
      com={ccom}
    />
    <CmEditorComTabTextBlockItemActions
      ccom={ccom}
      text={text}
      texti={texti}
    />
  </div>
);
