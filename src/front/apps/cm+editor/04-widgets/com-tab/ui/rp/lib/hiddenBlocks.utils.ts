import type { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditorHiddenBlockClassName } from '$cm+editor/shared/lib/consts';
import type { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import type { CmComOrder } from 'shared/const/cm/order/Order';

export const takeCmEditorComTabRpVisiblePreviewBlocks = (
  ccom: EditableCom,
  blocks: CmComRpPreviewBlock[],
  isShowHiddenBlocks: boolean,
) => {
  if (isShowHiddenBlocks) return blocks;
  const orders = ccom.orders ?? [];
  return blocks.filter(({ ordw }) => orders.find(ord => ord.wid === ordw)?.isVisible);
};

export const takeCmEditorComTabRpHiddenBlockClassName = (ord: CmComOrder | nil, isShowHiddenBlocks: boolean) => {
  if (!isShowHiddenBlocks || !ord || ord.isVisible) return '';
  return cmEditorHiddenBlockClassName;
};
