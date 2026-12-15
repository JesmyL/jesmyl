import { IExportableCom, IExportableOrder } from 'shared/api';
import { Bool } from 'shared/enums';
import { checkIsNil, checkIsNotNil } from 'shared/utils/checkIs';
import { checkIsEq } from 'shared/utils/checkIsEq';
import { takeCmComOrders, takeDisplayedValues, takeUnanchorFamily } from './unanchorFamily.utils';

export const copyMissingOrdValues = <Key extends keyof IExportableOrder>(
  ord: IExportableOrder,
  target: IExportableOrder,
  keys: readonly Key[],
) =>
  keys.forEach(key => {
    if (checkIsNil(ord[key]) && checkIsNotNil(target[key])) ord[key] = target[key];
  });

export const preserveFamilyOnUnanchor = (
  com: IExportableCom,
  anchor: IExportableOrder,
  target: IExportableOrder,
  mutate: () => void,
) => {
  const { afterTarget, afterAnchor } = takeUnanchorFamily(com, anchor, target);
  const family = [...afterTarget, ...afterAnchor];
  const preValues = takeDisplayedValues(family, com);

  mutate();
  afterAnchor.forEach(raw => copyMissingOrdValues(raw, target, ['t', 'c', 'p', 'o']));

  const postOrders = takeCmComOrders(com);

  family.forEach(raw => {
    const pre = preValues.get(raw.w);
    const post = postOrders.find(ord => ord.wid === raw.w);

    if (!pre || !post) return;
    if (!checkIsEq(pre.repeats, post.repeats)) raw.r = pre.repeats;
    if (pre.isVisible !== post.isVisible) raw.v = pre.isVisible ? Bool.True : Bool.False;
  });
};
