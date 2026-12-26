import { translateEditorBase } from '#basis/locale';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { CmEditorComAudioControlledList } from '$cm+editor/widgets/com-audio';
import { Dispatch, SetStateAction } from 'react';
import { CmAudioSrc } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComTabAudioRemovedList = ({
  ccom,
  removedHrefs,
  setRemovedHrefs,
}: {
  ccom: EditableCom;
  removedHrefs: CmAudioSrc[];
  setRemovedHrefs: Dispatch<SetStateAction<CmAudioSrc[]>>;
}) => {
  if (!removedHrefs.length) return null;

  return (
    <>
      <h2>{translateEditorBase(EditorLocaleKey.CmEditRemovedAudios)}</h2>
      <CmEditorComAudioControlledList
        srcs={removedHrefs}
        icon="PlusSignCircle"
        onToggle={async src => {
          await cmEditComClientTsjrpcMethods.toggleAudioLink({ comw: ccom.wid, link: src });
          setRemovedHrefs(prev => prev.filter(href => href !== src));
        }}
      />
    </>
  );
};
