import { ModalBody } from '#shared/ui/modal';
import { useState } from 'react';
import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { takeCmBroadcastMonolineSlideByStrId } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';
import { CmEditorComTabBroadcastSlideChangeModalMode } from './BroadcastSlideChangeModalMode.enum';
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
  const newSlide = takeCmBroadcastMonolineSlideByStrId(slides, strId);
  const [selectedMode, setSelectedMode] = useState(
    newSlide ? CmEditorComTabBroadcastSlideChangeModalMode.Diff : CmEditorComTabBroadcastSlideChangeModalMode.Original,
  );
  const mode = newSlide ? selectedMode : CmEditorComTabBroadcastSlideChangeModalMode.Original;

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
    </ModalBody>
  );
};
