import { IExportableCom } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { normalizeCmComSlideChanges } from 'shared/utils/cm/com/normalizeCmComSlideChanges.utils';
import { takeCmComSlideChangesMarks } from 'shared/utils/cm/com/takeCmComSlideChangesMarks.utils';
import { objectLength } from 'shared/utils/object.utils';

export const removeComSlideChangeMarkFromCom = (
  com: IExportableCom,
  nameSpacei: number,
  strid: CmBroadcastMonolineSlideOrdStrId,
) => {
  if (nameSpacei !== 0 && nameSpacei !== 1) throw 'Slide change namespace must be 0 or 1';

  const sc = normalizeCmComSlideChanges(com.sc);
  if (!sc) return;

  const marks = takeCmComSlideChangesMarks(sc, nameSpacei);
  if (!marks[strid]) return;
  delete marks[strid];

  if (objectLength(marks)) sc[nameSpacei] = marks;
  else delete sc[nameSpacei];

  com.sc = objectLength(sc) ? sc : null;
};
