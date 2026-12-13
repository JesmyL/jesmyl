import { cmComAudioPlayerSwitchIsPlay, cmComAudioPlayerUpdateCurrentTime } from '$cm/ext';
import { CmComAudioMarkPackTime } from 'shared/api';

export const makeCmEditorComAudioTimeConfiguratorAddMaker =
  (currentTime: CmComAudioMarkPackTime, setCurrentTime: (value: CmComAudioMarkPackTime) => void) =>
  (add: number) =>
  () => {
    const time = +(currentTime + add).toFixed(2) as CmComAudioMarkPackTime;

    if (time < 0) return;

    cmComAudioPlayerSwitchIsPlay(false);
    cmComAudioPlayerUpdateCurrentTime(time);
    setTimeout(cmComAudioPlayerSwitchIsPlay, 500, true);
    setCurrentTime(time);
  };
