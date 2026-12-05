import { translateEditorBase } from '#basis/locale';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComTextReplacementOptions, parseCmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';

export const makeCmEditorComTabRpOptions = (options: string): CmComTextReplacementOptions | string => {
  try {
    return parseCmComTextReplacementOptions(options);
  } catch (fragment) {
    return translateEditorBase(EditorLocaleKey.CmRpInvalidOption, { v: `${fragment}` });
  }
};
