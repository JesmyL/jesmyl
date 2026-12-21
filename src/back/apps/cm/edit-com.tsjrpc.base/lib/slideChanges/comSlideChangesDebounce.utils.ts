import { CmComWid } from 'shared/api';
import { howMillisecondsInMin } from 'shared/const/ms';
import { evaluateComSlideChanges } from './evaluateComSlideChanges';

const slideChangesTimers: PRecord<CmComWid, TimeOut> = {};

export const comSlideChangesDebounceMs = howMillisecondsInMin * 5;

export const runComSlideChangesEvaluation = (comw: CmComWid) => {
  void evaluateComSlideChanges(comw).catch(error => console.error('Com slide changes evaluation error', error));
};

export const restartComSlideChangesDebounce = (comw: CmComWid, delay = comSlideChangesDebounceMs) => {
  clearTimeout(slideChangesTimers[comw]);
  slideChangesTimers[comw] = setTimeout(() => {
    delete slideChangesTimers[comw];
    runComSlideChangesEvaluation(comw);
  }, delay);
};

export const clearComSlideChangesDebounce = (comw: CmComWid) => {
  clearTimeout(slideChangesTimers[comw]);
  delete slideChangesTimers[comw];
};
