import { CmAudioSrc, CmComAudioMarkPack } from 'shared/api';
import { objectValues } from 'shared/utils/object.utils';

export const takeTupleMarksCount = (pack: CmComAudioMarkPack[CmAudioSrc] | nil) =>
  objectValues(pack).filter(value => Array.isArray(value?.sel)).length;
