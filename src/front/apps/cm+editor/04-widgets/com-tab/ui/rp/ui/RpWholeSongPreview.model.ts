import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComRpOptionStatus, CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmEditorComTabRpOption } from '../lib/option.model';

export type CmEditorComTabRpWholeSongPreviewProps = {
  ccom: EditableCom;
  blocks: CmComRpPreviewBlock[];
  isError: boolean;
  isTrack: boolean;
  statuses: CmComRpOptionStatus[];
  option: CmEditorComTabRpOption | nil;
  onOptionChange: (option: CmEditorComTabRpOption) => void;
};
