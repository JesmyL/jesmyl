import { CmComAudioMarkPack, CmComAudioMarkSelector } from 'shared/api';
import { CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { checkIsArray, checkIsNotNil, checkIsObject, checkIsString } from 'shared/utils/checkIs';
import { forEachObjectEntries } from 'shared/utils/object.utils';
import { takeCmComAudioMarkPackTimeRenamedKey } from './takeCmComAudioMarkPackTimeKey.utils';

const parseSelector = (value: unknown): CmComAudioMarkSelector | nil => {
  if (checkIsString(value)) return value;
  if (checkIsArray(value) && value.every(item => typeof item === 'number'))
    return value as CmBroadcastMonolineSlideSelectorId;

  return null;
};

const parseSelectorValue = (value: unknown): CmComAudioMarkSelector | nil =>
  parseSelector(checkIsObject(value) ? value.sel : value);

export const takeFlatCmComAudioMarkPack = (pack: unknown): CmComAudioMarkPack | nil => {
  if (!checkIsObject(pack)) return null;

  const flatPack: Record<string, Record<string, CmComAudioMarkSelector>> = {};

  forEachObjectEntries(pack, (src, marks) => {
    if (!checkIsObject(marks)) return;

    const srcPack: Record<string, CmComAudioMarkSelector> = {};

    forEachObjectEntries(marks, (time, value) => {
      const selector = parseSelectorValue(value);
      if (checkIsNotNil(selector)) srcPack[takeCmComAudioMarkPackTimeRenamedKey(time)] = selector;
    });

    flatPack[src] = srcPack;
  });

  return flatPack as CmComAudioMarkPack;
};
