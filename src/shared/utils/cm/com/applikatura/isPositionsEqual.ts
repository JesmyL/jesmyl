import { checkIsNil } from 'shared/utils/checkIs';

const isLineEqual = (left: number[] | nil, right: number[] | nil) => {
  if (checkIsNil(left) || checkIsNil(right)) return checkIsNil(left) && checkIsNil(right);

  return left.length === right.length && left.every((value, i) => value === right[i]);
};

export const isCmOrderApplikaturaPositionsEqual = (left: (number[] | nil)[] | nil, right: (number[] | nil)[] | nil) => {
  if (checkIsNil(left) || checkIsNil(right)) return !left?.length && !right?.length;

  const length = Math.max(left.length, right.length);

  for (let i = 0; i < length; i++) if (!isLineEqual(left[i] ?? null, right[i] ?? null)) return false;

  return true;
};
