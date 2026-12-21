import { CmComSlideChanges, IExportableCom, UserId } from 'shared/api';
import { Bool } from 'shared/enums';
import { checkIsEq } from 'shared/utils/checkIsEq';
import { normalizeCmComSlideChanges } from 'shared/utils/cm/com/normalizeCmComSlideChanges.utils';
import { takeCmComSlideChangesMarks } from 'shared/utils/cm/com/takeCmComSlideChangesMarks.utils';
import { objectLength } from 'shared/utils/object.utils';
import { takeComSlidesForNameSpace } from './comSlideChangesSlides.utils';
import { takeSlideChangesNamespaceMarksDiff } from './takeComSlideChangesNamespaceDiff.utils';

const nameSpaceis = [0, 1] as const;

export const takeComSlideChangesUpdate = (
  oldCom: IExportableCom,
  newCom: IExportableCom,
  editorId: UserId | nil,
  now: number,
): CmComSlideChanges | null => {
  const prevSc = normalizeCmComSlideChanges(oldCom.sc);
  const sc: CmComSlideChanges = { dl: now, sh: Bool.False };
  const isTextTrigger = !checkIsEq(oldCom.t, newCom.t) || !checkIsEq(oldCom.rp, newCom.rp);
  let isChanged = isTextTrigger;

  nameSpaceis.forEach(nameSpacei => {
    const oldSlides = takeComSlidesForNameSpace(oldCom, nameSpacei);
    const newSlides = takeComSlidesForNameSpace(newCom, nameSpacei);
    const prevMarks = takeCmComSlideChangesMarks(prevSc, nameSpacei);
    const marks = takeSlideChangesNamespaceMarksDiff(oldSlides, newSlides, prevMarks, editorId, isTextTrigger);

    if (
      !checkIsEq(
        oldSlides.map(slide => [slide.id, slide.text]),
        newSlides.map(slide => [slide.id, slide.text]),
      )
    )
      isChanged = true;
    if (!checkIsEq(prevMarks, marks)) isChanged = true;

    if (objectLength(marks)) sc[nameSpacei] = marks;
  });

  return isChanged ? sc : null;
};
