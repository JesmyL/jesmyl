import { translateEditorBase } from '#basis/locale';
import { CmOrigin } from 'shared/model/cm/mp3.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { isAudioFilePath } from 'shared/utils/cm/isAudioFilePath.utils';

export const takeMp3UrlErrorMessage = (url: string, origins?: readonly CmOrigin[]) => {
  if (!url || !origins) return '';

  try {
    const theUrl = new URL(url);
    if (isAudioFilePath(theUrl.pathname)) return translateEditorBase(EditorLocaleKey.CmEditorUnknownSource);
    return '';
  } catch (_e) {
    return translateEditorBase(EditorLocaleKey.CmEditorInvalidUrl);
  }
};
