import { hookEffectPipe, setTimeoutPipe } from '#shared/lib/hookEffectPipe';
import { useCmComLaterList } from '$cm/entities/com';
import {
  cmComAudioPlayerGetSrc,
  cmComAudioPlayerIsPlayAtom,
  cmComAudioPlayerSetSrc,
} from '$cm/entities/com-audio-player';
import { cmTsjrpcClient } from '$cm/shared/tsjrpc';
import { useEffect, useRef } from 'react';
import { CmCom } from 'shared/const/cm/Com';
import { howMillisecondsInMin } from 'shared/const/ms';

export const useCmComCompositionControls = (ccom: CmCom | nil) => {
  const { addLaterComw, laterComws } = useCmComLaterList();
  const comListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ccom?.wid == null) return;
    if (comListRef.current) comListRef.current.scrollTop = 0;

    return hookEffectPipe()
      .pipe(
        setTimeoutPipe(() => addLaterComw(ccom.wid), 3000),
        setTimeoutPipe(() => cmTsjrpcClient.printComwVisit({ comw: ccom.wid }), howMillisecondsInMin * 2),
      )
      .effect();
  }, [addLaterComw, ccom?.wid]);

  useEffect(() => {
    if (!cmComAudioPlayerIsPlayAtom.get() && !ccom?.audio?.includes(cmComAudioPlayerGetSrc() as never)) {
      if (ccom?.audio?.[0]) cmComAudioPlayerSetSrc(ccom.audio[0]);
    }
  }, [ccom?.audio]);

  return { laterComws, comListRef };
};
