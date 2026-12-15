import { IExportableCom, IExportableOrder, OrderRepeats } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { deepClone } from 'shared/utils/clone';
import { comBlockKinds } from 'shared/values/cm/block-kinds/BlockKind';

export const takeCmComOrders = (com: IExportableCom) => new CmCom(com, null, null, Bool.False).setOrders() ?? [];

const takeInheritRun = (ords: IExportableOrder[], afterw: number) => {
  const run: IExportableOrder[] = [];
  let i = ords.findIndex(ord => ord.w === afterw) + 1;

  while (i < ords.length && comBlockKinds.kinds.find(kindBlock => kindBlock.key === ords[i].k)?.isInherit)
    run.push(ords[i++]);

  return run;
};

export const takeUnanchorFamily = (com: IExportableCom, anchor: IExportableOrder, target: IExportableOrder) => {
  const ords = com.o ?? [];

  return {
    afterTarget: takeInheritRun(ords, target.w),
    afterAnchor: takeInheritRun(ords, anchor.w),
  };
};

export const takeDisplayedValues = (family: IExportableOrder[], com: IExportableCom) => {
  const orders = takeCmComOrders(com);
  const values = new Map<number, { repeats: OrderRepeats | nil; isVisible: boolean }>();

  family.forEach(raw => {
    const entry = orders.find(ord => ord.wid === raw.w);

    if (entry) values.set(raw.w, { repeats: deepClone(entry.repeats), isVisible: entry.isVisible });
  });

  return values;
};
