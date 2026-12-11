import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';
import { parseCmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpLine, CmEditorComTabRpLinesUnion } from './option.model';
import { cmEditorComTabRpEmptyRules } from './rules';

export const takeCmEditorComTabRpLinesUnion = (rules: CmComTextReplacementRule[] | nil): CmEditorComTabRpLinesUnion => {
  const tails = new Set<CmAudioTail>();
  let hasSimple = false;

  (rules ?? cmEditorComTabRpEmptyRules).forEach(rule => {
    try {
      const options = parseCmComTextReplacementOptions(rule[2]);

      if (options.disabled) return;
      hasSimple ||= options.hasSimple;
      options.tails.forEach(tail => tails.add(tail));
    } catch {
      return;
    }
  });

  return { hasSimple, tails: [...tails].sort() };
};

export const takeCmEditorComTabRpLineState = (
  union: CmEditorComTabRpLinesUnion,
  tail: CmAudioTail | nil,
): { showSelector: boolean; line: CmEditorComTabRpLine } => {
  const showSelector = union.hasSimple && union.tails.length > 0;

  if (!union.tails.length) return { showSelector, line: { isTrack: false, tail: null } };
  if (!union.hasSimple) return { showSelector, line: { isTrack: true, tail: takeTail(union.tails, tail) } };
  if (tail == null) return { showSelector, line: { isTrack: false, tail: null } };

  return { showSelector, line: { isTrack: true, tail: takeTail(union.tails, tail) } };
};

const takeTail = (tails: CmAudioTail[], tail: CmAudioTail | nil) =>
  tail != null && tails.includes(tail) ? tail : tails[0];
