import { translateEditorBase } from '#basis/locale';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpPreviewState } from './previewState.enum';

export const takeCmEditorComTabRpPreviewStateLabel = (state: CmEditorComTabRpPreviewState) =>
  state === CmEditorComTabRpPreviewState.Text
    ? translateEditorBase(EditorLocaleKey.CmRpPreviewStateText)
    : state === CmEditorComTabRpPreviewState.Original
      ? translateEditorBase(EditorLocaleKey.CmRpPreviewStateOriginal)
      : translateEditorBase(EditorLocaleKey.CmRpPreviewStateDiff);
