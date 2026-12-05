import { CmBroadcastShowChordedSlideMode } from '#shared/model/cm/Cm.model';
import { HorizontalDirection } from '#shared/model/Direction';
import { CmAudioTail, CmComWid } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId, CmBroadcastScreenConfig } from 'shared/model/cm/broadcast';

export interface CmBroadcastSchWgtLiveDataValue {
  slideId: CmBroadcastMonolineSlideOrdStrId | nil;
  comw: CmComWid;
  fromLinei: number;
  toLinei: number;
  isChorded: boolean;
  isNextChorded: boolean;
  /** @deprecated */
  text: string | string[];
  html: string | string[];
  hash: string;
  nextText: string;
  allSlideHtmls?: (string | string[])[];
  config: CmBroadcastScreenConfig;
  dir: HorizontalDirection;
  chordedMode: CmBroadcastShowChordedSlideMode;
  /** md5-хвост звуковой дорожки, играющей на трансляции (нужен для правил замены трек-слайдов) */
  audioSrc: CmAudioTail | nil;
}
