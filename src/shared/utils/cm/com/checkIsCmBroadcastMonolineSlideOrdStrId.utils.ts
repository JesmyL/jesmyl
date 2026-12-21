import { makeRegExp } from 'regexpert';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsString } from 'shared/utils/checkIs';

export const checkIsCmBroadcastMonolineSlideOrdStrId = (value: unknown): value is CmBroadcastMonolineSlideOrdStrId =>
  checkIsString(value) && makeRegExp('/^w-?\\d+(?:\\.\\d+)?l-?\\d+(?:r\\d+)?(?:s\\d+)?$/').test(value);
