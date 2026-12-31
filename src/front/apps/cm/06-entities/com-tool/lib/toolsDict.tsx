import { MenuComToolName } from 'shared/api';
import React, { ReactNode } from 'react';
import { CmComToolBemoledChords } from '../ui/BemoledChords';
import { CmComToolBroadcast } from '../ui/BroadcastComTool';
import { CmComToolCatsBinds } from '../ui/CatsBindsComTool';
import { CmComToolChordHardLevel } from '../ui/ChordHardLevelComTool';
import { CmComToolChordImages } from '../ui/ChordImagesComTool';
import { CmComToolChordsVariant } from '../ui/ChordsVariantComTool';
import { CmComToolComComment } from '../ui/ComCommentComTool';
import { CmComToolCopyText } from '../ui/ComCopyTextTool';
import { CmComToolFavorite } from '../ui/FavoriteComTool';
import { CmComToolFullscreen } from '../ui/FullscreenComTool';
import { CmComToolHideMetronome } from '../ui/HideMetronomeComTool';
import { CmComToolMiniAnchorSwitch } from '../ui/MiniAnchorSwitchComTool';
import { CmComToolOpenPlayer } from '../ui/OpenPlayerComTool';
import { CmComToolPlayerPlay } from '../ui/PlayerPlayComTool';
import { CmComToolQrComShare } from '../ui/QrComShareComTool';
import { CmComToolSelected } from '../ui/SelectedComTool';

const RedactComTool = React.lazy(() => import('../ui/RedactComTool'));

export const cmComToolDict: Record<MenuComToolName, ReactNode> = {
  [MenuComToolName.MarkCom]: <CmComToolFavorite />,
  [MenuComToolName.FullscreenMode]: <CmComToolFullscreen />,
  [MenuComToolName.ChordsVariant]: <CmComToolChordsVariant />,
  [MenuComToolName.ShowTranslation]: <CmComToolBroadcast />,
  [MenuComToolName.ChordImages]: <CmComToolChordImages />,
  [MenuComToolName.SelectedToggle]: <CmComToolSelected />,
  [MenuComToolName.OpenPlayer]: <CmComToolOpenPlayer />,
  [MenuComToolName.HideMetronome]: <CmComToolHideMetronome />,
  [MenuComToolName.IsMiniAnchor]: <CmComToolMiniAnchorSwitch />,
  [MenuComToolName.QrShare]: <CmComToolQrComShare />,
  [MenuComToolName.CatsBinds]: <CmComToolCatsBinds />,
  [MenuComToolName.ComComment]: <CmComToolComComment />,
  [MenuComToolName.CopyCom]: <CmComToolCopyText />,
  [MenuComToolName.ChordHardLevel]: <CmComToolChordHardLevel />,
  [MenuComToolName.EditCom]: <RedactComTool />,
  [MenuComToolName.BemoledChords]: <CmComToolBemoledChords />,
  [MenuComToolName.PlayerPlay]: <CmComToolPlayerPlay />,
};
