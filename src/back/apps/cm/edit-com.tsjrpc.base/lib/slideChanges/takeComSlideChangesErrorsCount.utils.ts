import { IExportableCom } from 'shared/api';
import {
  countComAwkwardLineBreaksErrors,
  countComChordsErrors,
  countComChordsMismatchErrors,
  countComHiddenBlocksErrors,
  countComRpErrors,
  countComTextErrors,
} from './comSlideChangesErrorChecks.utils';

const errorChecks = [
  countComTextErrors,
  countComChordsErrors,
  countComRpErrors,
  countComAwkwardLineBreaksErrors,
  countComChordsMismatchErrors,
  countComHiddenBlocksErrors,
];

export const takeComSlideChangesErrorsCount = (comRow: IExportableCom) =>
  errorChecks.reduce((sum, check) => {
    try {
      return sum + check(comRow);
    } catch (_error) {
      return sum;
    }
  }, 0);
