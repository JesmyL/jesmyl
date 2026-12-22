import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { CopyTextButton } from '#shared/ui/CopyTextButton';
import { ModalBody, ModalFooter } from '#shared/ui/modal';
import { CmAudioSrc, CmComWid } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsNil, checkIsNotNil } from 'shared/utils/checkIs';
import { makeCmComTextInnerHtmlProp } from 'shared/utils/cm/com/const';
import { takeCmEditorComAudioMarkPlaceholderSlideText } from '../lib/takeCmEditorComAudioMarkPlaceholderSlideText';
import { CmEditorComAudioMarkPlaceholderSettingsDeleteButton } from './CmEditorComAudioMarkPlaceholderSettingsDeleteButton';

interface Props {
  comw: CmComWid;
  src: CmAudioSrc;
  strId: CmBroadcastMonolineSlideOrdStrId;
  slides: CmBroadcastMonolineSlide[];
}

export const CmEditorComAudioMarkPlaceholderSettingsModalInner = ({ comw, src, strId, slides }: Props) => {
  const text = takeCmEditorComAudioMarkPlaceholderSlideText(slides, strId);
  const isCanDelete = useCheckUserAccessRights()(AccessRightRule.CmComAudioMarks, CRUDOperation.D);

  return (
    <>
      <ModalBody>
        {checkIsNil(text) && <span className="text-xKO">??????</span>}
        {checkIsNotNil(text) && (
          <div
            className="white-pre"
            {...makeCmComTextInnerHtmlProp(text)}
          />
        )}
      </ModalBody>
      {isCanDelete && (
        <ModalFooter className="gap-5">
          {strId && (
            <CopyTextButton
              text={strId}
              description={strId}
              withoutIcon
              className="opacity-50"
            />
          )}
          <CmEditorComAudioMarkPlaceholderSettingsDeleteButton
            comw={comw}
            src={src}
            strId={strId}
          />
        </ModalFooter>
      )}
    </>
  );
};
