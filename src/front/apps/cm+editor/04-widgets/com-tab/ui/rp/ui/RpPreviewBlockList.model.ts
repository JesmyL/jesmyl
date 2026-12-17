import { CmComOrderWid } from 'shared/api';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';

export interface ICmEditorComTabRpPreviewBlockListProps {
  ccom: EditableCom;
  blocks: CmComRpPreviewBlock[];
  showChords: boolean;
  state: CmEditorComTabRpPreviewState;
  orderWids?: Map<CmComOrderWid, number>;
  isSticky?: boolean;
  culpritRuleisByOrdw?: Map<CmComOrderWid, number[]>;
  onToggleOrd?: (wid: CmComOrderWid) => void;
  onLastIndexChange?: (wid: CmComOrderWid, lastIndex: number) => void;
}

export interface ICmEditorComTabRpPreviewBlockListItemProps {
  block: CmComRpPreviewBlock;
  ord: CmComOrder;
  ordi: number;
  showChords: boolean;
  state: CmEditorComTabRpPreviewState;
  orderWids?: Map<CmComOrderWid, number>;
  isSticky?: boolean;
  culpritRuleisByOrdw?: Map<CmComOrderWid, number[]>;
  onToggleOrd?: (wid: CmComOrderWid) => void;
  onLastIndexChange?: (wid: CmComOrderWid, lastIndex: number) => void;
}
