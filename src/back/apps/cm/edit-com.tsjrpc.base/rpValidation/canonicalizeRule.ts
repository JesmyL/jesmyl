import { backLocalePayload } from 'back/locales/back';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import {
  parseCmComTextReplacementOptions,
  parseCmComTextReplacementRegExp,
  serializeCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';
import { editorLocales } from './editorLocales';

const throwInvalid = (key: EditorLocaleKey.CmRpInvalidRule): never => {
  throw backLocalePayload(langi => editorLocales[langi][key]);
};

export const canonicalizeCmComRpRule = ([
  regExp,
  replaceTo,
  options,
]: CmComTextReplacementRule): CmComTextReplacementRule | null => {
  const parsedRegExp = parseCmComTextReplacementRegExp(regExp);
  if (!parsedRegExp) return throwInvalid(EditorLocaleKey.CmRpInvalidRule);

  try {
    return [parsedRegExp, replaceTo, serializeCmComTextReplacementOptions(parseCmComTextReplacementOptions(options))];
  } catch {
    return null;
  }
};
