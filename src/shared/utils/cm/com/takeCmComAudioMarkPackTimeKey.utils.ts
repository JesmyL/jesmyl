import { CmComAudioMarkPackTime, CmComAudioMarkPackTimeKey } from 'shared/api';

export const takeCmComAudioMarkPackTimeScalar = (time: string | number): CmComAudioMarkPackTime => {
  const scalar = +time === 0.11 ? 0 : +time;

  return +scalar.toFixed(2) as CmComAudioMarkPackTime;
};

export const takeCmComAudioMarkPackTimeKey = (time: string | number): CmComAudioMarkPackTimeKey => {
  const scalar = takeCmComAudioMarkPackTimeScalar(time);
  if (!scalar) return '0' as CmComAudioMarkPackTimeKey;

  return (Number.isInteger(scalar) ? `${scalar}.0` : `${scalar}`) as CmComAudioMarkPackTimeKey;
};

export function takeCmComAudioMarkPackTimeRenamedKey(time: CmComAudioMarkPackTimeKey): CmComAudioMarkPackTimeKey;
export function takeCmComAudioMarkPackTimeRenamedKey(time: string | number): string;
export function takeCmComAudioMarkPackTimeRenamedKey(time: string | number): string | number {
  const key = `${time}`;
  const scalar = +key;
  if (key === '0' || `${scalar}` !== key || !Number.isInteger(scalar)) return key;

  return `${scalar}.0`;
}
