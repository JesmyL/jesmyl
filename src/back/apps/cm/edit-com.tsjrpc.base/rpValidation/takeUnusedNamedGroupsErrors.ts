import { CmComTextReplacementRule, Langi } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import {
  parseCmComTextReplacementOptions,
  takeCmComTextReplacementRuleUnusedNamedGroups,
} from 'shared/utils/cm/com/textReplacement';
import { stringTemplater } from 'shared/utils/stringTemplater';
import { editorLocales } from './editorLocales';

export const takeCmComRpUnusedNamedGroupsErrors = (rules: CmComTextReplacementRule[], langi?: Langi): string[] =>
  rules.flatMap(rule => {
    let options: ReturnType<typeof parseCmComTextReplacementOptions>;
    try {
      options = parseCmComTextReplacementOptions(rule[2]);
    } catch {
      return [];
    }
    const unusedNames = takeCmComTextReplacementRuleUnusedNamedGroups(rule, options);
    if (!unusedNames.length) return [];
    const text = String(editorLocales[langi ?? Langi.Ru][EditorLocaleKey.CmRpUnusedNamedGroupError]);

    return unusedNames.map(name => stringTemplater(text, { n: name }));
  });
