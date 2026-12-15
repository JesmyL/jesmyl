import { IExportableOrder } from 'shared/api';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { comBlockKinds } from 'shared/values/cm/block-kinds/BlockKind';

const checkIsInheritKind = (kind: IExportableOrder['k']) =>
  comBlockKinds.kinds.some(kindBlock => kindBlock.key === kind && kindBlock.isInherit);

export const cmComOrderCheckIsAnchorReplica = (ords: IExportableOrder[], source: IExportableOrder) => {
  if (!checkIsInheritKind(source.k)) return false;

  const sourcei = ords.indexOf(source);
  let lead: IExportableOrder | nil = null;

  for (let i = sourcei - 1; i >= 0; i--) {
    if (checkIsInheritKind(ords[i].k)) continue;

    lead = ords[i];
    break;
  }

  return (
    checkIsNotNil(lead) && ords.some((ord, ordi) => ordi > sourcei && ord.a === lead.w && !checkIsInheritKind(ord.k))
  );
};
