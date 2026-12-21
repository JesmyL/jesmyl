import { CmComSlideChangeMark, CmComSlideChanges } from 'shared/api';
import { Bool } from 'shared/enums';
import { checkIsNumber, checkIsObject, checkIsString, checkIsUndefined } from 'shared/utils/checkIs';
import { forEachObjectEntries, objectLength } from 'shared/utils/object.utils';

export const isCmComSlideChangeMark = (value: unknown): value is CmComSlideChangeMark =>
  checkIsObject(value) &&
  checkIsString(value.t) &&
  (checkIsUndefined(value.x) || checkIsString(value.x)) &&
  (checkIsNumber(value.au) || checkIsString(value.au));

export const normalizeCmComSlideChanges = (raw: unknown): CmComSlideChanges | null => {
  if (!checkIsObject(raw)) return null;
  const sc: CmComSlideChanges = {};

  forEachObjectEntries(raw, (key, value) => {
    if (key === 'dl') {
      if (checkIsNumber(value)) sc.dl = value;
      return;
    }

    if (key === 'sh') {
      if (checkIsNumber(value)) sc.sh = value ? Bool.True : Bool.False;
      return;
    }

    const nameSpacei = Number(key);
    if (nameSpacei !== 0 && nameSpacei !== 1) return;

    const marks: PRecord<string, CmComSlideChangeMark> = {};
    if (checkIsObject(value)) {
      forEachObjectEntries(value, (strId, mark) => {
        if (isCmComSlideChangeMark(mark)) marks[strId] = mark;
      });
    }

    if (objectLength(marks)) sc[nameSpacei] = marks;
  });

  return sc;
};
