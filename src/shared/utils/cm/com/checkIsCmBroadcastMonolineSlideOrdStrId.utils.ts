import { makeRegExp } from 'regexpert';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsString } from 'shared/utils/checkIs';

export const checkIsCmBroadcastMonolineSlideOrdStrId = (value: unknown): value is CmBroadcastMonolineSlideOrdStrId =>
  checkIsString(value) && makeRegExp('/^o-?\\d+(?:\\.\\d+)?(?:l-?\\d+)?(?:r\\d+)?(?:w\\d+)?$/').test(value);

export const makeCmBroadcastMonolineSlideOrdPersistedStrId = (strId: CmBroadcastMonolineSlideOrdStrId) =>
  strId.slice(1);

export const parseCmBroadcastMonolineSlideOrdPersistedStrId = (key: string): CmBroadcastMonolineSlideOrdStrId | nil => {
  const strId = `o${key}` as CmBroadcastMonolineSlideOrdStrId;
  return checkIsCmBroadcastMonolineSlideOrdStrId(strId) ? strId : null;
};

export const parseCmBroadcastMonolineSlideOrdAnyStrId = (value: string): CmBroadcastMonolineSlideOrdStrId | nil =>
  checkIsCmBroadcastMonolineSlideOrdStrId(value) ? value : parseCmBroadcastMonolineSlideOrdPersistedStrId(value);
