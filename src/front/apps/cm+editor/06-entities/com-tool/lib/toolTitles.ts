import { translateBase, translateEditorBase } from '#basis/locale';
import { cmComIsChordHardLevelAtom } from '$cm/entities/index';
import { MenuComToolName } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';

export const cmEditorComToolTitles: Record<CmEditorComToolName, () => string> = {
  [CmEditorComToolName.Tracks]: () => translateEditorBase(EditorLocaleKey.CmRpTracks),
  [CmEditorComToolName.TrackLine]: () => translateEditorBase(EditorLocaleKey.CmEditorToolTrackLine),
  [CmEditorComToolName.TrackSrc]: () => translateEditorBase(EditorLocaleKey.CmEditorToolTrackSrc),
  [CmEditorComToolName.RpPreviewState]: () => translateEditorBase(EditorLocaleKey.CmEditorToolPreviewState),
  [CmEditorComToolName.IsOpenPlayer]: () => translateBase(BaseLocaleKey.CmListsPlayer),
  [CmEditorComToolName.ChordHardLevel]: () =>
    translateBase(it => it[BaseLocaleKey.CmMarkComTool][MenuComToolName.ChordHardLevel], {
      v: `${cmComIsChordHardLevelAtom.get()}`,
    }),
  [CmEditorComToolName.ShowHiddenBlocks]: () => translateEditorBase(EditorLocaleKey.CmEditorShowHiddenBlocks),
  [CmEditorComToolName.NlNameSpace]: () => translateBase(BaseLocaleKey.CmBroadcastLineSeparator),
  [CmEditorComToolName.LookJSON]: () => translateEditorBase(EditorLocaleKey.LookJSON),
};
