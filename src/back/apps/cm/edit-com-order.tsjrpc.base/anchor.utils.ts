import { IExportableOrder } from 'shared/api';
import { checkIsNil } from 'shared/utils/checkIs';
import { checkIsEq } from 'shared/utils/checkIsEq';

export const comparableAnchorKeys = ['t', 'c', 'p', 'r', 'v', 'e', 'o', 'md'] as const;

const takeTrimmedPositions = (positions: IExportableOrder['p']) => {
  if (checkIsNil(positions)) return positions;

  let length = positions.length;
  while (length && checkIsNil(positions[length - 1])) length--;

  return positions.slice(0, length);
};

const takeAnchorComparableValue = (ord: IExportableOrder, key: (typeof comparableAnchorKeys)[number]) =>
  key === 'p' ? takeTrimmedPositions(ord.p) : ord[key];

export const deleteAnchorIdenticalValues = (ord: IExportableOrder, target: IExportableOrder) => {
  comparableAnchorKeys.forEach(key => {
    if (checkIsNil(ord[key])) return;
    if (!checkIsEq(takeAnchorComparableValue(ord, key), takeAnchorComparableValue(target, key))) return;

    delete ord[key];
  });
};
