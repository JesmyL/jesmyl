import { translateEditorBase } from '#basis/locale';
import { ModalFooter, ModalHeader } from '#shared/ui/modal';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { useCmUsersDisplayInfo } from '$cm/shared/state';
import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { checkIsNumber } from 'shared/utils/checkIs';
import { takeUserAuthName } from 'shared/utils/user.utils';
import { useMemo } from 'react';
import { CmEditorComTabBroadcastSlideChangeModalBody } from './BroadcastSlideChangeModalBody';
import { CmEditorComTabBroadcastSlideChangeRemoveButton } from './BroadcastSlideChangeRemoveButton';

export const CmEditorComTabBroadcastSlideChangeModal = ({
  ccom,
  slides,
  nameSpacei,
  strId,
  mark,
  onClose,
}: {
  ccom: EditableCom;
  slides: CmBroadcastMonolineSlide[];
  nameSpacei: number;
  strId: CmBroadcastMonolineSlideOrdStrId;
  mark: CmComSlideChangeMark;
  onClose: () => void;
}) => {
  const usersInfoQuery = useMemo(() => ({ userIds: checkIsNumber(mark.au) ? [mark.au] : [] }), [mark.au]);
  const { byId } = useCmUsersDisplayInfo(usersInfoQuery);
  const authorName = checkIsNumber(mark.au) ? takeUserAuthName(byId.get(mark.au)?.uauth) : '';
  return (
    <>
      {authorName && (
        <ModalHeader>{translateEditorBase(EditorLocaleKey.CmEditorSlideChangeAuthor, { u: authorName })}</ModalHeader>
      )}
      <CmEditorComTabBroadcastSlideChangeModalBody
        mark={mark}
        slides={slides}
        strId={strId}
      />
      <ModalFooter>
        <CmEditorComTabBroadcastSlideChangeRemoveButton
          comw={ccom.wid}
          nameSpacei={nameSpacei}
          strId={strId}
          onClose={onClose}
        />
      </ModalFooter>
    </>
  );
};
