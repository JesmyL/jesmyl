import { CmComWid } from 'shared/api';
import { howMillisecondsInMin } from 'shared/const/ms';
import { checkIsNotNil } from 'shared/utils/checkIs';

export const makePerComFeedbackLabeler = () => {
  const timers: PRecord<CmComWid, TimeOut> = {};

  return (comw: CmComWid, makeLabel: () => string): nil | string => {
    if (checkIsNotNil(timers[comw])) return null;

    timers[comw] = setTimeout(() => delete timers[comw], howMillisecondsInMin * 5);

    return makeLabel();
  };
};
