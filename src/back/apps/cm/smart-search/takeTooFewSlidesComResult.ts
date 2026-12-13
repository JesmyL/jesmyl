import { IExportableCom } from 'shared/api';
import { takeFlatCmComAudioMarkPack } from 'shared/utils/cm/com/takeFlatCmComAudioMarkPack.utils';
import { takeTooFewSlidesBothResult } from './takeTooFewSlidesBothResult';
import { takeTooFewSlidesOneResult } from './takeTooFewSlidesOneResult';
import { takeTupleMarksCount } from './takeTupleMarksCount';

export const takeTooFewSlidesComResult = (rawComRow: IExportableCom) => {
  const comRow = { ...rawComRow, am: takeFlatCmComAudioMarkPack(rawComRow.am) };
  const has0 = comRow.nl?.[0] != null;
  const has1 = comRow.nl?.[1] != null;
  if (!has0 && !has1) return null;

  const tracks = comRow.al ?? [];
  let descriptionTracki: number | nil = null;

  if (has0 && has1) {
    const { isMatch, slidesCount } = takeTooFewSlidesBothResult(comRow);
    if (!isMatch) return null;
    if (tracks.length > 1) {
      const digitTracki = tracks.findIndex(
        (_, tracki) => takeTupleMarksCount(comRow.am?.[tracks[tracki]]) * 1.5 < slidesCount,
      );
      if (digitTracki >= 0) descriptionTracki = digitTracki;
    }
  } else {
    const { isMatch, mismatchi } = takeTooFewSlidesOneResult(comRow);
    if (!isMatch) return null;
    if (tracks.length > 1 && mismatchi >= 0) descriptionTracki = mismatchi;
  }

  return { comw: comRow.w, dsc: descriptionTracki == null ? null : `${descriptionTracki + 1}` };
};
