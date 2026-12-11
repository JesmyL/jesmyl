import { translateEditorBase } from '#basis/locale';
import { CmComTextReplacementScope } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';

export const makeCmEditorComTabRpOptionsTitle = (options: CmComTextReplacementOptions | string) => {
  if (typeof options === 'string') return options;

  const titles: string[] = [];

  if (options.scope & CmComTextReplacementScope.SimpleText)
    titles.push(translateEditorBase(EditorLocaleKey.CmRpScopeSimpleText));

  titles.push(...options.tails);

  return titles.join(' • ');
};
