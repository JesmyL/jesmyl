import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmAudioTail } from 'shared/api';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export type CmEditorComTabRpWholeSongPreviewProps = {
  ccom: EditableCom;
  blocks: CmComRpPreviewBlock[];
  isError: boolean;
  isTrack: boolean;
  showModeSelector: boolean;
  onIsTrackChange: (isTrack: boolean) => void;
  tail: CmAudioTail | nil;
  onTailChange: (tail: CmAudioTail) => void;
};
