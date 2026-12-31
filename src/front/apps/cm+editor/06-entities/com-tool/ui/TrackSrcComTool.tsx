import type { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { useCmEditorComSrcSearchParam } from '$cm+editor/shared/lib/useCmEditorComSrcSearchParam';
import { CmEditorComToolName } from 'shared/model/cm/cm-editor-com-tool.enum';
import { useCmEditorComToolComContext } from '../state/contexts';
import { CmEditorComToolSelect } from './ComToolSelect';

export const CmEditorComToolTrackSrc = () => {
  const ccom = useCmEditorComToolComContext();
  if (!ccom) return;

  return <Content ccom={ccom} />;
};

const Content = ({ ccom }: { ccom: EditableCom }) => {
  const { src, setSrc } = useCmEditorComSrcSearchParam();

  return (
    <CmEditorComToolSelect
      tool={CmEditorComToolName.TrackSrc}
      icon="PinLocation01"
      items={(ccom.audio ?? []).map(tail => ({ id: tail, title: tail }))}
      selectedId={src}
      onSelect={setSrc}
    />
  );
};
