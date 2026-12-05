import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions, parseCmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';

export const takeSmartSearchRpOptions = (rule: CmComTextReplacementRule): CmComTextReplacementOptions | null => {
  try {
    return parseCmComTextReplacementOptions(rule[2]);
  } catch {
    return null;
  }
};
