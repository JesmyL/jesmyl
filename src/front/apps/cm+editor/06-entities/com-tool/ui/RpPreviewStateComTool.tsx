import { CmComTool } from '$cm/entities/com-tool';
import { takeCmEditorComTabRpPreviewStateLabel, useCmEditorComTabRpPreviewState } from '$cm+editor/widgets/com-tab';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { cmEditorComToolTitles } from '../lib/toolTitles';

const stateIcons: KnownStameskaIconName[] = ['MinusPlusSquare02', 'CheckmarkBadge01', 'Text'];

export const CmEditorComToolRpPreviewState = () => {
  const { state, cycleState } = useCmEditorComTabRpPreviewState();

  return (
    <CmComTool
      title={cmEditorComToolTitles[CmEditorComToolName.RpPreviewState]()}
      icon={stateIcons[state]}
      rightNode={<span className="text-x7">{takeCmEditorComTabRpPreviewStateLabel(state)}</span>}
      onClick={cycleState}
    />
  );
};
