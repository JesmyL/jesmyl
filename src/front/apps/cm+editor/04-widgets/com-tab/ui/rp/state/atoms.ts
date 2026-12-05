import { atom } from 'atomaric';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';

export const cmEditorComTabRpOpenedRuleiAtom = atom<number | null>(null);
export const cmEditorComTabRpPreviewStateAtom = atom<CmEditorComTabRpPreviewState>(CmEditorComTabRpPreviewState.Diff);
