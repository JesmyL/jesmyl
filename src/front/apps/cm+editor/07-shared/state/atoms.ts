import { atom } from 'atomaric';
import { CmComWid } from 'shared/api';

type History = PRecord<CmComWid, PRecord<SKey<number>, string[]>>;

export const cmEditorComTextsEditsHistoryAtom = atom<History>({});
export const cmEditorComChordEditsHistoryAtom = atom<History>({});

export const cmEditorComIsOpenPlayerAtom = atom(false);
export const cmEditorShowHiddenBlocksAtom = atom(false, 'cm:editorShowHiddenBlocks');
