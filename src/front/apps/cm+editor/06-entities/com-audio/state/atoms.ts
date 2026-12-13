import { atom } from 'atomaric';
import { CmComAudioMarkPackTime } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';

export const cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom = atom<CmComAudioMarkPackTime | null>(null);
export const cmEditorComAudioMarkPlaceholderSettingsAtom = atom<CmBroadcastMonolineSlideOrdStrId | null>(null);
