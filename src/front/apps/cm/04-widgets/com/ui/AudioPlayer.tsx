import { hideAppFooterAtom } from '#basis/state/hideAppFooterAtom';
import {
  cmComAudioPlayerIsPlayAtom,
  cmComAudioPlayerPlaySrcAtom,
  cmComAudioPlayerSetSrc,
  CmComAudioPlayerWithMarks,
} from '$cm/entities/com-audio-player';
import { cmComIsAudioPlayerHiddenAtom } from '$cm/entities/index';
import { useAtomValue } from 'atomaric';
import { useEffect } from 'react';
import { CmCom } from 'shared/const/cm/Com';

export const CmComAudioPlayerInCompositionPage = ({ ccom }: { ccom: CmCom }) => {
  const playSrc = useAtomValue(cmComAudioPlayerPlaySrcAtom);
  const isHiddenFooter = useAtomValue(hideAppFooterAtom);
  const isPlay = useAtomValue(cmComAudioPlayerIsPlayAtom);
  const isPlayerHidden = useAtomValue(cmComIsAudioPlayerHiddenAtom);

  const isPlayOtherAudio = !!playSrc && !ccom.audio?.some(audioSrc => audioSrc === playSrc);

  useEffect(() => {
    if (!isPlay && isPlayOtherAudio && ccom.audio?.[0]) cmComAudioPlayerSetSrc(ccom.audio[0]);
  }, [ccom.audio, isPlay, isPlayOtherAudio]);

  return (
    !isHiddenFooter &&
    (!isPlayerHidden || isPlay) && (
      <>
        {!!ccom.audio?.length && (
          <CmComAudioPlayerWithMarks
            links={ccom.audio}
            com={ccom}
            className={isPlayOtherAudio ? 'top-[calc(var(--header-height)+31px+var(--safe-top))]' : ''}
          />
        )}
        {isPlayOtherAudio && isPlay && (
          <CmComAudioPlayerWithMarks
            links={playSrc}
            com={ccom}
            hideMarksForce
          />
        )}
      </>
    )
  );
};
