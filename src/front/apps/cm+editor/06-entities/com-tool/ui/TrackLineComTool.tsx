import type { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import {
  cmEditorComTabRpEmptyRules,
  takeCmEditorComTabRpLineItems,
  useCmEditorComTabRpLine,
} from '$cm+editor/widgets/com-tab';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { useCmEditorComToolComContext } from '../state/contexts';
import { CmEditorComToolSelect } from './ComToolSelect';

export const CmEditorComToolTrackLine = () => {
  const ccom = useCmEditorComToolComContext();
  if (!ccom) return;

  return <Content ccom={ccom} />;
};

const Content = ({ ccom }: { ccom: EditableCom }) => {
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const { line, tails, setTail } = useCmEditorComTabRpLine(rules);

  return (
    <CmEditorComToolSelect
      tool={CmEditorComToolName.TrackLine}
      icon="Computer"
      items={takeCmEditorComTabRpLineItems(tails)}
      selectedId={line.isTrack ? line.tail : null}
      onSelect={setTail}
    />
  );
};
