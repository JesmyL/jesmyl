import { Atom, atom } from 'atomaric';
import { EeStorePack } from 'shared/api';

export let cmEditorEERulesPageSizeAtom: Atom<number>;
export let cmEditorEERulesCurrentPageAtom: Atom<number>;
export let cmEditorEERulesIsCheckBibleAtom: Atom<boolean>;
export let cmEditorEERulesIsOpenSearchWordAtom: Atom<boolean>;
export let cmEditorEERulesEditedWordsAtom: Atom<EeStorePack>;
export let cmEditorEERulesPageWordsAtom: Atom<string[]>;
export let cmEditorEERulesPageFirstWordsAtom: Atom<string[]>;
export let cmEditorEERulesCandidatesTotalAtom: Atom<number>;
export let cmEditorEERulesIsLoadingAtom: Atom<boolean>;

export const cmEditorEERulesInitAtoms = () => {
  cmEditorEERulesEditedWordsAtom ??= atom({});
  cmEditorEERulesPageSizeAtom ??= atom(50);
  cmEditorEERulesCurrentPageAtom ??= atom(0);
  cmEditorEERulesIsCheckBibleAtom ??= atom(false);
  cmEditorEERulesIsOpenSearchWordAtom ??= atom(false);
  cmEditorEERulesPageWordsAtom ??= atom<string[]>([]);
  cmEditorEERulesPageFirstWordsAtom ??= atom<string[]>([]);
  cmEditorEERulesCandidatesTotalAtom ??= atom(0);
  cmEditorEERulesIsLoadingAtom ??= atom(false);
};
