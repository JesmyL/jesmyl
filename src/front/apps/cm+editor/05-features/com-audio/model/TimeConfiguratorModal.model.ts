import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { Atom } from 'atomaric';
import { CmAudioTail, CmComAudioMarkPackTime, CmComAudioMarkSelector } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';

export interface CmEditorComAudioTimeConfiguratorModalSource {
  time: CmComAudioMarkPackTime;
  com: EditableCom;
  src: CmAudioTail;
  pinTimeAtom: Atom<CmComAudioMarkPackTime | null>;
  nameSpaceSlides: CmBroadcastMonolineSlide[][];
  nameSpacei: number;
}

export interface CmEditorComAudioTimeConfiguratorModalState {
  time: CmComAudioMarkPackTime;
  com: EditableCom;
  src: CmAudioTail;
  pinTimeAtom: Atom<CmComAudioMarkPackTime | null>;
  selector: CmComAudioMarkSelector | null;
  tupleSelector: CmBroadcastMonolineSlideSelectorId | null;
  title: string;
  isShortTime: boolean;
  isPhantom: boolean;
  slides: CmBroadcastMonolineSlide[];
}
