import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { CopyTextButton } from '#shared/ui/CopyTextButton';
import { ModalFooter } from '#shared/ui/modal';
import { cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom } from '$cm+editor/entities/com-audio';
import { CmAudioTail, CmComAudioMarkPackTime, CmComAudioMarkSelector, CmComWid } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { checkIsCmBroadcastMonolineSlideSelector } from 'shared/utils/cm/com/checkIsCmBroadcastMonolineSlideSelector.utils';
import { convertCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { cmEditorComAudioMarkTimeApply } from '../lib/cmEditorComAudioMarkTimeApply';

interface Props {
  time: CmComAudioMarkPackTime;
  currentTime: CmComAudioMarkPackTime;
  src: CmAudioTail;
  comw: CmComWid;
  selector: CmComAudioMarkSelector | nil;
}

export const CmEditorComAudioTimeConfiguratorModalFooter = ({ time, currentTime, src, comw, selector }: Props) => {
  const checkAccess = useCheckUserAccessRights();

  if (!checkAccess(AccessRightRule.CmComAudioMarks, CRUDOperation.U)) return null;

  const displayStr = selector
    ? checkIsCmBroadcastMonolineSlideSelector(selector)
      ? convertCmBroadcastMonolineSlideOrdLineId(selector)
      : selector
    : '';

  return (
    <ModalFooter className="gap-5">
      {displayStr && (
        <CopyTextButton
          text={displayStr}
          description={displayStr}
          withoutIcon
          className="opacity-50"
        />
      )}
      <Button
        icon="CheckmarkCircle01"
        disabled={time === currentTime || currentTime < 0}
        onClick={async () => {
          await cmEditorComAudioMarkTimeApply({ newTime: currentTime, src, time, comw });
          cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom.reset();
        }}
      >
        {translateEditorBase(EditorLocaleKey.CmEditorApply)}
      </Button>
    </ModalFooter>
  );
};
