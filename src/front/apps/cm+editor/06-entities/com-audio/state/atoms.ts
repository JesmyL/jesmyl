import { Atom, atom } from 'atomaric';
import { CmComAudioMarkPackTime } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { CmEditorComAudioPendingUpload } from '../model/pendingUpload.model';

export const cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom = atom<CmComAudioMarkPackTime | null>(null);
export const cmEditorComAudioMarkPlaceholderSettingsAtom = atom<CmBroadcastMonolineSlideOrdStrId | null>(null);

export let cmEditorComAudioPendingUploadsAtom: Atom<CmEditorComAudioPendingUpload[]>;

export const cmEditorComAudioInitAtoms = () => {
  cmEditorComAudioPendingUploadsAtom ??= atom<CmEditorComAudioPendingUpload[]>([]);
};
