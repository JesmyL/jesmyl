import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { ModalFooter } from '#shared/ui/modal';
import { cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom } from '$cm+editor/entities/com-audio';
import { CmAudioTail, CmComAudioMarkPackTime, CmComWid } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { cmEditorComAudioMarkTimeApply } from '../lib/cmEditorComAudioMarkTimeApply';

interface Props {
  time: CmComAudioMarkPackTime;
  currentTime: CmComAudioMarkPackTime;
  src: CmAudioTail;
  comw: CmComWid;
}

export const CmEditorComAudioTimeConfiguratorModalFooter = ({ time, currentTime, src, comw }: Props) => {
  const checkAccess = useCheckUserAccessRights();

  if (!checkAccess(AccessRightRule.CmComAudioMarks, CRUDOperation.U)) return null;

  return (
    <ModalFooter>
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
