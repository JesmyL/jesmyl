import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export type CmEditorComTabRpWholeSongPreviewProps = {
  ccom: EditableCom;
  blocks: CmComRpPreviewBlock[];
  isError: boolean;
  isTrack: boolean;
};
