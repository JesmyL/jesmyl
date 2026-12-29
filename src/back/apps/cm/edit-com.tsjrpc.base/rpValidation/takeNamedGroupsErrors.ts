import { CmComTextReplacementRule, Langi } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import {
  hasCmComTextReplacementRuleNamedGroupsError,
  parseCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';
import { stringTemplater } from 'shared/utils/stringTemplater';
import { editorLocales } from './editorLocales';

export const takeCmComRpNamedGroupsErrors = (rules: CmComTextReplacementRule[], langi?: Langi): string[] =>
  rules.flatMap(rule => {
    let options: ReturnType<typeof parseCmComTextReplacementOptions>;
    try {
      options = parseCmComTextReplacementOptions(rule[2]);
    } catch {
      return [];
    }
    if (!hasCmComTextReplacementRuleNamedGroupsError(rule, options)) return [];

    return [
      stringTemplater(String(editorLocales[langi ?? Langi.Ru][EditorLocaleKey.CmRpInvalidOption]), {
        v: `ng=${options.namedGroups}`,
      }),
    ];
  });
