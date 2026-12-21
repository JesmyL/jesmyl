import { translateEditorBase } from '#basis/locale';
import { ModalBody } from '#shared/ui/modal';
import { useUserInfoDict } from '$index/shared/state';
import { useState } from 'react';
import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { takeCmBroadcastMonolineSlideByStrId } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';
import { takeUserAuthName } from 'shared/utils/user.utils';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';
import { CmEditorComTabBroadcastSlideChangeModalContent } from './BroadcastSlideChangeModalContent';
import { CmEditorComTabBroadcastSlideChangeModalModeToggle } from './BroadcastSlideChangeModalModeToggle';

export const CmEditorComTabBroadcastSlideChangeModalBody = ({
  mark,
  slides,
  strId,
}: {
  mark: CmComSlideChangeMark;
  slides: CmBroadcastMonolineSlide[];
  strId: CmBroadcastMonolineSlideOrdStrId;
}) => {
  const { byId } = useUserInfoDict();
  const newSlide = takeCmBroadcastMonolineSlideByStrId(slides, strId);
  const [selectedMode, setSelectedMode] = useState(
    newSlide ? CmEditorComTabRpPreviewState.Diff : CmEditorComTabRpPreviewState.Original,
  );
  const mode = newSlide ? selectedMode : CmEditorComTabRpPreviewState.Original;
  const authorName = takeUserAuthName(byId.get(mark.au)?.uauth);

  return (
    <ModalBody>
      <CmEditorComTabBroadcastSlideChangeModalModeToggle
        mode={mode}
        hasCurrent={newSlide != null}
        onChange={setSelectedMode}
      />
      <CmEditorComTabBroadcastSlideChangeModalContent
        mark={mark}
        newSlide={newSlide}
        mode={mode}
      />
      <div className="mt-3 text-x3">
        {translateEditorBase(EditorLocaleKey.CmEditorSlideChangeAuthor, { u: authorName })}
      </div>
    </ModalBody>
  );
};
