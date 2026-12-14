import { CmAudioTail } from 'shared/api';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpLine } from './option.model';

export const takeCmEditorComTabRpRuleLine = (
  options: CmComTextReplacementOptions | nil,
  tail: CmAudioTail | nil,
): CmEditorComTabRpLine => {
  if (!options) return { isTrack: false, tail: null };

  const { hasSimple, tails } = options;

  if (!tails.length) return { isTrack: false, tail: null };
  if (tail != null && tails.includes(tail)) return { isTrack: true, tail };
  if (hasSimple) return { isTrack: false, tail: null };

  return { isTrack: true, tail: tails[0] };
};

export const takeCmEditorComTabRpRuleLineIds = (options: CmComTextReplacementOptions): (CmAudioTail | nil)[] => [
  ...(options.hasSimple ? [null] : []),
  ...options.tails,
];
