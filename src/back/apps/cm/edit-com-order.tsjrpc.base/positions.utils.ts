import { IExportableOrder } from 'shared/api';
import { checkIsNil } from 'shared/utils/checkIs';
import { removeEmptyRightValues } from 'shared/utils/removeEmptyRightValues';

export const copyPositions = (positions: (number[] | nil)[] | nil): (number[] | nil)[] | nil =>
  positions?.map(line => (checkIsNil(line) ? null : line.slice())) ?? null;

export const clearEmptyPositionsPack = (leadOrd: IExportableOrder, isKeepEmptyArrays = false) => {
  const pack = leadOrd._p;
  if (checkIsNil(pack)) return;

  removeEmptyRightValues(pack, (it, size) => checkIsNil(it) || (!isKeepEmptyArrays && !size));
  if (!pack.length) delete leadOrd._p;
};
