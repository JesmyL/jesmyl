import { addDebouncedEventListenerPipe, hookEffectPipe } from '#shared/lib/hookEffectPipe';
import { cmShowChordedSlideModeAtom } from '$cm/shared/state';
import { cmPlayerBroadcastAudioSrcAtom } from '$cm/shared/state/broadcast.atoms';
import { useEffect, useState } from 'react';
import { CmBroadcastSchWgtLiveDataValue } from 'shared/model/cm/SchWgtLive';
import { CmBroadcastLiveList } from './List';
import { CmBroadcastLiveSlide } from './Slide';

export const CmBroadcastLiveScreen = (
  props: CmBroadcastSchWgtLiveDataValue & {
    isForceSlideMode?: boolean;
  },
) => {
  const [subUpdates, setSubUpdates] = useState(0);

  useEffect(() => {
    cmShowChordedSlideModeAtom.set(props.chordedMode);
  }, [props.chordedMode]);

  useEffect(() => {
    cmPlayerBroadcastAudioSrcAtom.set(props.audioSrc ?? null);
  }, [props.audioSrc]);

  useEffect(() => {
    let i = 0;

    return hookEffectPipe()
      .pipe(addDebouncedEventListenerPipe(100, window, 'resize', () => setSubUpdates(++i)))
      .effect();
  }, []);

  return props.isForceSlideMode || window.innerWidth > window.innerHeight ? (
    <CmBroadcastLiveSlide
      {...props}
      subUpdates={subUpdates}
    />
  ) : (
    <CmBroadcastLiveList {...props} />
  );
};
