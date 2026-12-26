import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComAudioControlledList, CmEditorComAudioPendingList } from '$cm+editor/widgets/com-audio';
import { Dispatch, SetStateAction } from 'react';
import { CmAudioSrc, CmAudioTail, parseCmAudioTail } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComTabAudioBoundList = ({
  ccom,
  removeAudio,
  detachAudio,
  setRemovedHrefs,
}: {
  ccom: EditableCom;
  removeAudio: (tail: CmAudioTail) => Promise<boolean>;
  detachAudio: (link: CmAudioSrc) => Promise<boolean>;
  setRemovedHrefs: Dispatch<SetStateAction<CmAudioSrc[]>>;
}) => {
  const checkAccess = useCheckUserAccessRights();

  return (
    <>
      <h2>{translateEditorBase(EditorLocaleKey.CmEditorNewBoundAudio)}</h2>
      <CmEditorComAudioPendingList />
      {ccom.audio?.length ? (
        <CmEditorComAudioControlledList
          srcs={ccom.audio}
          icon="CancelCircle"
          isCanDelete={ccom.isDayFromCreate() || checkAccess(AccessRightRule.CmComAudio, CRUDOperation.D)}
          isTrashOnLocal
          onToggle={async (src, isLocal) => {
            const tail = isLocal ? parseCmAudioTail(src) : null;
            if (isLocal && !tail) return;

            const isDetached = isLocal && tail ? await removeAudio(tail) : await detachAudio(src);
            if (isDetached) setRemovedHrefs(prev => prev.concat(src));
          }}
        />
      ) : (
        <div>{translateEditorBase(EditorLocaleKey.CmEditorNewNoTracks)}</div>
      )}
    </>
  );
};
