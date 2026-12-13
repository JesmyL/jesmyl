import type { EditableComOrder } from '$cm+editor/shared/classes/EditableComOrder';
import type { IEditableComLineProps } from '$cm+editor/shared/model/Repeats';
import type { ICmComOrderLineAsComponentProps } from '$cm/entities/com-order-line';
import { takeCmOrderFamilyRootWid } from 'shared/utils/cm/com/takeCmOrderFamilyRootWid.utils';
import { takeCmEditorTabComRepeatsBlockedPositions } from './takeCmEditorTabComRepeatsBlockedPositions.utils';

export const takeCmEditorTabComRepeatsWordClass = (
  orders: EditableComOrder[] | nil,
  start: IEditableComLineProps | nil,
  isChordBlock: boolean,
) => {
  if (!start) return () => '';
  if (isChordBlock) return () => 'inactive-word';
  const startOrdi = orders?.findIndex(ord => ord.wid === start.ord.wid) ?? -1;
  const rootWid = takeCmOrderFamilyRootWid(start.ord);
  const blockedByOrdi = orders?.map(ord =>
    takeCmOrderFamilyRootWid(ord) === rootWid ? takeCmEditorTabComRepeatsBlockedPositions(ord) : null,
  );

  return (props: ICmComOrderLineAsComponentProps, wordi: number) => {
    const { ord, ordi, linei } = props;
    if (ord.wid === start.ord.wid && linei === start.linei && wordi === start.wordi) return '';
    const blocked = blockedByOrdi?.[ordi];
    if (!blocked || ordi < startOrdi) return 'inactive-word';
    const isBeforeStart = linei < start.linei || (linei === start.linei && wordi < start.wordi);
    if (ordi === startOrdi && isBeforeStart) return 'inactive-word';
    return blocked.has(`${linei}:${wordi}`) ? 'inactive-word' : '';
  };
};
