import type { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import {
  cmEditorComTabRpEmptyRules,
  takeCmEditorComTabRpOptionItems,
  useCmEditorComTabRpOptionSelection,
  useCmEditorComTabRpOptionsStatuses,
} from '$cm+editor/widgets/com-tab';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { useCmEditorComToolComContext } from '../state/contexts';
import { CmEditorComToolSelect } from './ComToolSelect';

export const CmEditorComToolTracks = () => {
  const ccom = useCmEditorComToolComContext();
  if (!ccom) return;

  return <Content ccom={ccom} />;
};

const Content = ({ ccom }: { ccom: EditableCom }) => {
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const { statuses } = useCmEditorComTabRpOptionsStatuses({ ccom, rules });
  const [option, setOption] = useCmEditorComTabRpOptionSelection(statuses);

  return (
    <CmEditorComToolSelect
      tool={CmEditorComToolName.Tracks}
      icon="Voice"
      items={takeCmEditorComTabRpOptionItems(statuses)}
      selectedId={option?.tail}
      onSelect={id => setOption({ tail: id })}
    />
  );
};
