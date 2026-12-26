import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { useCmEditorComAudioDetach, useCmEditorComAudioRemove } from '$cm+editor/features/com-audio';
import { useState } from 'react';
import { CmAudioSrc } from 'shared/api';
import { CmEditorComTabAudioAddBlock } from './TabComAudioAddBlock';
import { CmEditorComTabAudioBoundList } from './TabComAudioBoundList';
import { CmEditorComTabAudioRemovedList } from './TabComAudioRemovedList';

export const CmEditorComTabAudio = ({ ccom }: { ccom: EditableCom }) => {
  const [removedHrefs, setRemovedHrefs] = useState<CmAudioSrc[]>([]);
  const [openAddBlock, setOpenAddBlock] = useState(false);
  const checkAccess = useCheckUserAccessRights();
  const removeAudio = useCmEditorComAudioRemove(ccom?.wid);
  const detachAudio = useCmEditorComAudioDetach(ccom?.wid);

  if (!ccom) return null;

  return (
    <>
      <CmEditorComTabAudioBoundList
        ccom={ccom}
        removeAudio={removeAudio}
        detachAudio={detachAudio}
        setRemovedHrefs={setRemovedHrefs}
      />
      <CmEditorComTabAudioRemovedList
        ccom={ccom}
        removedHrefs={removedHrefs}
        setRemovedHrefs={setRemovedHrefs}
      />
      {checkAccess(AccessRightRule.CmComAudio, CRUDOperation.C) &&
        (openAddBlock ? (
          <CmEditorComTabAudioAddBlock ccom={ccom} />
        ) : (
          <LazyIcon
            icon="PlusSignCircle"
            className="text-xOK m-5"
            onClick={() => setOpenAddBlock(true)}
          />
        ))}
    </>
  );
};
