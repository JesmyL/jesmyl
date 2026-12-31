import { atom } from 'atomaric';
import { CmAudioTail } from 'shared/api';
import { CmEditorComTabRpOption } from '../lib/option.model';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';

export const cmEditorComTabRpOpenedRuleiAtom = atom<number | null>(null);
export const cmEditorComTabRpLineAtom = atom<CmAudioTail | nil>(null);
export const cmEditorComTabRpOptionAtom = atom<CmEditorComTabRpOption | nil>(null);
export const cmEditorComTabRpPreviewStateAtom = atom<CmEditorComTabRpPreviewState>(CmEditorComTabRpPreviewState.Diff);
