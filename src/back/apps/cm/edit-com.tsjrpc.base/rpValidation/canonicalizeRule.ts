import { backLocalePayload } from 'back/locales/back';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import {
  parseCmComTextReplacementOptions,
  parseCmComTextReplacementRegExp,
  serializeCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';
import { editorLocales } from './editorLocales';
import { normalizeCmComRpNamedRule } from './normalizeNamedRule';

const throwInvalid = (key: EditorLocaleKey.CmRpInvalidRule): never => {
  throw backLocalePayload(langi => editorLocales[langi][key]);
};

export const canonicalizeCmComRpRule = (rule: CmComTextReplacementRule): CmComTextReplacementRule | null => {
  const parsedRegExp = parseCmComTextReplacementRegExp(rule[0]);
  if (!parsedRegExp) return throwInvalid(EditorLocaleKey.CmRpInvalidRule);

  try {
    const parsedOptions = parseCmComTextReplacementOptions(rule[2]);
    const normalized = normalizeCmComRpNamedRule(rule, parsedOptions.namedGroups);
    parsedOptions.namedGroups = normalized.namedGroups;

    return [normalized.regExp, normalized.replaceTo, serializeCmComTextReplacementOptions(parsedOptions)];
  } catch {
    return null;
  }
};
