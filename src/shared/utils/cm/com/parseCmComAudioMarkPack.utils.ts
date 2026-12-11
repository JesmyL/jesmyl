import { CmComAudioMarkPack, CmComAudioMarkPackValue, CmComAudioMarkSelector } from 'shared/api';
import { CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { checkIsArray, checkIsNil, checkIsObject, checkIsString } from 'shared/utils/checkIs';
import { forEachObjectEntries } from 'shared/utils/object.utils';

const parseSelector = (value: unknown): CmComAudioMarkSelector | nil => {
  if (checkIsString(value)) return value;
  if (checkIsArray(value) && value.every(item => typeof item === 'number'))
    return value as CmBroadcastMonolineSlideSelectorId;

  return null;
};

export const parseCmComAudioMarkPackValue = (value: unknown): CmComAudioMarkPackValue | nil => {
  if (checkIsNil(value)) return null;

  if (checkIsObject(value)) {
    const sel = parseSelector(value.sel);
    if (checkIsNil(sel)) return null;

    return { sel, ns: typeof value.ns === 'number' ? value.ns : null };
  }

  const sel = parseSelector(value);
  return sel ? { sel, ns: null } : null;
};

export const parseCmComAudioMarkPack = (pack: unknown): CmComAudioMarkPack | nil => {
  if (!checkIsObject(pack)) return null;

  const parsed: Record<string, Record<string, CmComAudioMarkPackValue>> = {};

  forEachObjectEntries(pack, (src, marks) => {
    if (!checkIsObject(marks)) return;

    const srcPack: Record<string, CmComAudioMarkPackValue> = {};

    forEachObjectEntries(marks, (time, value) => {
      const parsedValue = parseCmComAudioMarkPackValue(value);
      if (parsedValue) srcPack[time] = parsedValue;
    });

    parsed[src] = srcPack;
  });

  return parsed as CmComAudioMarkPack;
};
