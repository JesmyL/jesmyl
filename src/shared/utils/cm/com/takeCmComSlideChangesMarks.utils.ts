import { CmComSlideChangeMark, CmComSlideChanges } from 'shared/api';
import { checkIsObject } from 'shared/utils/checkIs';
import { forEachObjectEntries, objectLength } from 'shared/utils/object.utils';
import { isCmComSlideChangeMark } from './normalizeCmComSlideChanges.utils';

export const takeCmComSlideChangesMarks = (
  sc: CmComSlideChanges | nil,
  nameSpacei: number,
): PRecord<string, CmComSlideChangeMark> => {
  const marks: PRecord<string, CmComSlideChangeMark> = {};
  if (!checkIsObject(sc)) return marks;

  forEachObjectEntries(sc, (key, value) => {
    if (Number(key) !== nameSpacei || !checkIsObject(value)) return;
    forEachObjectEntries(value, (strId, mark) => {
      if (isCmComSlideChangeMark(mark)) marks[strId] = { t: mark.t, au: mark.au };
    });
  });

  return marks;
};

export const countCmComSlideChangesMarks = (sc: CmComSlideChanges | nil) =>
  objectLength(takeCmComSlideChangesMarks(sc, 0)) + objectLength(takeCmComSlideChangesMarks(sc, 1));
