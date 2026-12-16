import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { Button } from '#shared/components/ui/button';
import { ModalBody } from '#shared/ui/modal';
import {
  cmComAudioPlayerIsFromPlayerPageAtom,
  cmComAudioPlayerSwitchIsPlay,
  cmComAudioPlayerUpdateCurrentTime,
} from '$cm/ext';
import { CmComAudioMarkPackTime } from 'shared/api';
import { makeCmComTextInnerHtmlProp } from 'shared/utils/cm/com/const';
import { CmEditorComAudioTimeConfiguratorDeltaButton } from './CmEditorComAudioTimeConfiguratorDeltaButton';

interface Props {
  currentTime: CmComAudioMarkPackTime;
  isPause: boolean;
  addMaker: (add: number) => () => void;
  text: string | nil;
}

export const CmEditorComAudioTimeConfiguratorModalBody = ({ currentTime, isPause, addMaker, text }: Props) => {
  const checkAccess = useCheckUserAccessRights();
  const isCanUpdate = checkAccess(AccessRightRule.CmComAudioMarks, CRUDOperation.U);

  return (
    <ModalBody>
      <div className="flex justify-around">
        <Button
          icon="PlayCircle"
          onClick={() => {
            cmComAudioPlayerIsFromPlayerPageAtom.set(false);
            cmComAudioPlayerUpdateCurrentTime(currentTime);
            cmComAudioPlayerSwitchIsPlay(true);
          }}
        />
        {isCanUpdate && (
          <div>
            <div className="flex gap-2 justify-center">
              <CmEditorComAudioTimeConfiguratorDeltaButton
                delta={1}
                isAdd={1}
                isPause={isPause}
                addMaker={addMaker}
              />
              .
              <CmEditorComAudioTimeConfiguratorDeltaButton
                delta={0.1}
                isAdd={1}
                isPause={isPause}
                addMaker={addMaker}
              />
              <CmEditorComAudioTimeConfiguratorDeltaButton
                delta={0.01}
                isAdd={1}
                isPause={isPause}
                addMaker={addMaker}
              />
            </div>
            <div className="flex justify-center text-2xl">{currentTime.toFixed(2)}</div>
            <div className="flex gap-2 justify-center">
              <CmEditorComAudioTimeConfiguratorDeltaButton
                delta={-1}
                isPause={isPause}
                addMaker={addMaker}
              />
              .
              <CmEditorComAudioTimeConfiguratorDeltaButton
                delta={-0.1}
                isPause={isPause}
                addMaker={addMaker}
              />
              .
              <CmEditorComAudioTimeConfiguratorDeltaButton
                delta={-0.01}
                isPause={isPause}
                addMaker={addMaker}
              />
            </div>
          </div>
        )}
      </div>

      <div
        className="white-pre"
        {...makeCmComTextInnerHtmlProp(text)}
      />
    </ModalBody>
  );
};
