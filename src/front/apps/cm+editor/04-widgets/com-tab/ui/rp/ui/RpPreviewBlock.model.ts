import { CmComRpPreviewBlock, CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';

export interface ICmEditorComTabRpPreviewBlockProps {
  block: CmComRpPreviewBlock;
  ord: CmComOrder;
  ordi: number;
  showChords: boolean;
  state: CmEditorComTabRpPreviewState;
  underlineChanges?: boolean;
  isBound?: boolean;
  hasNoChanges?: boolean;
  culpritRuleis?: number[];
  onClick?: () => void;
}

export interface ICmEditorComTabRpPreviewLineProps {
  line: CmComRpPreviewSegment[];
  ord: CmComOrder;
  ordi: number;
  linei: number;
  showChords: boolean;
  state: CmEditorComTabRpPreviewState;
  underlineChanges?: boolean;
}
