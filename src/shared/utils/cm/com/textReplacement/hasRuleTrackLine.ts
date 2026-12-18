import { CmAudioTail } from 'shared/api';
import { CmComTextReplacementOptions } from './model';

export const hasRuleTrackLine = (options: CmComTextReplacementOptions, tail: CmAudioTail | nil) =>
  options.tails.length > 0 && (tail == null || options.tails.includes(tail));
