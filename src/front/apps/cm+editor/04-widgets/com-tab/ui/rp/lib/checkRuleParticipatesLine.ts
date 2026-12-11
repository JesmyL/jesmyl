import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpLine } from './option.model';

export const checkCmEditorComTabRpRuleParticipatesLine = (
  options: CmComTextReplacementOptions | string,
  line: CmEditorComTabRpLine,
) => {
  if (typeof options === 'string') return false;

  return line.isTrack ? line.tail != null && options.tails.includes(line.tail) : options.hasSimple;
};
