import { useScreenBroadcastWindows } from '#features/broadcast/hooks/windows';
import { isShowBroadcastTextAtom, useIsShowBroadcastInitialSlide } from '#features/broadcast/initial-slide-context';
import { LiveBroadcastAppProps } from '#shared/model/cm/Cm.model';
import { cmBroadcastCurrentNameSpaceiAtom, cmBroadcastSwitchBlockDirectionAtom } from '$cm/entities/broadcast';
import { cmPlayerBroadcastAudioSrcAtom, useCmComCurrentMarkValues } from '$cm/ext';
import { useCmBroadcastScreenConfigs } from '$cm/shared/lib/broadcast';
import { cmShowChordedSlideModeAtom } from '$cm/shared/state';
import { useAuth } from '$index/shared/state';
import { useAtomValue } from 'atomaric';
import { useEffect, useMemo } from 'react';
import { CmCom } from 'shared/const/cm/Com';
import { IndexSchWBroadcastLiveDataValue } from 'shared/model/index/Index.model';
import { makeCmComNbspHtmlText } from 'shared/utils/cm/com/const';
import { takeUserAuthName } from 'shared/utils/user.utils';

export const CmLiveSlidesAudioTrackBroadcast = (props: LiveBroadcastAppProps & { com: CmCom }) => {
  const config = useCmBroadcastScreenConfigs()[0];
  const chordedMode = useAtomValue(cmShowChordedSlideModeAtom);
  const dir = useAtomValue(cmBroadcastSwitchBlockDirectionAtom);
  const isHide = !useAtomValue(isShowBroadcastTextAtom);
  const isShowInitialSlide = useIsShowBroadcastInitialSlide();
  const nameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);
  const audioSrc = useAtomValue(cmPlayerBroadcastAudioSrcAtom);
  const windows = useScreenBroadcastWindows();

  const { html, nextHtml, audioSlides, slidei } = useCmComCurrentMarkValues(props.com, config.case);
  const allSlideHtmls = useMemo(() => audioSlides.map(slide => makeCmComNbspHtmlText(slide.text)), [audioSlides]);

  const fio = takeUserAuthName(useAuth());
  const currentSlide = audioSlides.at(slidei);
  const nextSlide = audioSlides.at(slidei + 1);

  const { fromLinei, id, toLinei, minText } = currentSlide?.slide || {};
  const isChorded = !!currentSlide?.isChorded;
  const isNextChorded = !!nextSlide?.isChorded;
  const comw = props.com.wid;

  useEffect(() => {
    return setTimeoutEffect(() => {
      const liveData: IndexSchWBroadcastLiveDataValue = {
        fio,
        isHide,
        isShowInitialSlide,
        cm: {
          config,
          comw,
          slideId: id,

          fromLinei: fromLinei ?? 0,
          toLinei: toLinei ?? 0,

          text: html,
          html,
          hash: minText ?? '',
          isChorded,

          nextText: nextHtml,
          allSlideHtmls,
          isNextChorded,
          dir,
          chordedMode,
          audioSrc,
        },
      };

      const sendData = { schw: props.schw, data: liveData };
      windows.forEach(win => win?.send(sendData));
    }, 100);
  }, [
    chordedMode,
    comw,
    config,
    dir,
    fio,
    fromLinei,
    html,
    id,
    isChorded,
    isHide,
    isShowInitialSlide,
    isNextChorded,
    minText,
    nextHtml,
    toLinei,
    nameSpacei,
    windows,
    props.schw,
    allSlideHtmls,
    audioSrc,
  ]);

  return <></>;
};
