import { translateEditorBase } from '#basis/locale';
import { CmOrigin } from 'shared/model/cm/mp3.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const takeMp3UrlSourceHint = (url: string, origins?: readonly CmOrigin[]) => {
  if (!url || !origins) return '';

  try {
    const theUrl = new URL(url);
    return origins.some(origin => origin === theUrl.origin)
      ? ''
      : translateEditorBase(EditorLocaleKey.CmEditorUnknownSource);
  } catch (_e) {
    return '';
  }
};
