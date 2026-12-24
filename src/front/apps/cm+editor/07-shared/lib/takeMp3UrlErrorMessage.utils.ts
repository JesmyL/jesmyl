import { translateEditorBase } from '#basis/locale';
import { CmOrigin } from 'shared/model/cm/mp3.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const takeMp3UrlErrorMessage = (url: string, origins?: readonly CmOrigin[]) => {
  if (!url || !origins) return '';

  try {
    const theUrl = new URL(url);
    if (!origins.some(origin => origin === theUrl.origin))
      return translateEditorBase(EditorLocaleKey.CmEditorUnknownSource);
    return '';
  } catch (_e) {
    return translateEditorBase(EditorLocaleKey.CmEditorInvalidUrl);
  }
};
