import { CmComAudioMarkPackTime } from 'shared/api';

export const takeMarkTimeScalar = (time: SKey<CmComAudioMarkPackTime>): CmComAudioMarkPackTime => {
  const scalar = +time === 0.11 ? 0 : +time;

  return +scalar.toFixed(2) as CmComAudioMarkPackTime;
};
