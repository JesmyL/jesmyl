import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { ReactNode } from 'react';
import { CmEditorComToolChordHardLevel } from '../ui/ChordHardLevelComTool';
import { CmEditorComToolIsOpenPlayer } from '../ui/IsOpenPlayerComTool';
import { CmEditorComToolLookJSON } from '../ui/LookJSONComTool';
import { CmEditorComToolNlNameSpace } from '../ui/NlNameSpaceComTool';
import { CmEditorComToolRpPreviewState } from '../ui/RpPreviewStateComTool';
import { CmEditorComToolShowHiddenBlocks } from '../ui/ShowHiddenBlocksComTool';
import { CmEditorComToolTracks } from '../ui/TracksComTool';
import { CmEditorComToolTrackLine } from '../ui/TrackLineComTool';
import { CmEditorComToolTrackSrc } from '../ui/TrackSrcComTool';

export const cmEditorComToolDict: Record<CmEditorComToolName, ReactNode> = {
  [CmEditorComToolName.Tracks]: <CmEditorComToolTracks />,
  [CmEditorComToolName.TrackLine]: <CmEditorComToolTrackLine />,
  [CmEditorComToolName.TrackSrc]: <CmEditorComToolTrackSrc />,
  [CmEditorComToolName.RpPreviewState]: <CmEditorComToolRpPreviewState />,
  [CmEditorComToolName.IsOpenPlayer]: <CmEditorComToolIsOpenPlayer />,
  [CmEditorComToolName.ChordHardLevel]: <CmEditorComToolChordHardLevel />,
  [CmEditorComToolName.ShowHiddenBlocks]: <CmEditorComToolShowHiddenBlocks />,
  [CmEditorComToolName.NlNameSpace]: <CmEditorComToolNlNameSpace />,
  [CmEditorComToolName.LookJSON]: <CmEditorComToolLookJSON />,
};

export const cmEditorComToolKeys: CmEditorComToolName[] = [
  CmEditorComToolName.Tracks,
  CmEditorComToolName.TrackLine,
  CmEditorComToolName.TrackSrc,
  CmEditorComToolName.RpPreviewState,
  CmEditorComToolName.IsOpenPlayer,
  CmEditorComToolName.ChordHardLevel,
  CmEditorComToolName.ShowHiddenBlocks,
  CmEditorComToolName.NlNameSpace,
  CmEditorComToolName.LookJSON,
];
