import { translateEditorBase } from '#basis/locale';
import { CmComTextReplacementScope } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const makeCmEditorComTabRpScopeTitle = (scope: number) => {
  const titles: string[] = [];

  if (scope & CmComTextReplacementScope.SimpleText)
    titles.push(translateEditorBase(EditorLocaleKey.CmRpScopeSimpleText));
  if (scope & CmComTextReplacementScope.TrackSlides)
    titles.push(translateEditorBase(EditorLocaleKey.CmRpScopeTrackSlides));

  return titles.join(' + ');
};
