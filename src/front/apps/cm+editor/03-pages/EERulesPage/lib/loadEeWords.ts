import { translateBase } from '#basis/locale';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { cmEditorClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { toast } from 'sonner';
import {
  cmEditorEERulesCandidatesTotalAtom,
  cmEditorEERulesCurrentPageAtom,
  cmEditorEERulesIsCheckBibleAtom,
  cmEditorEERulesIsLoadingAtom,
  cmEditorEERulesPageFirstWordsAtom,
  cmEditorEERulesPageSizeAtom,
  cmEditorEERulesPageWordsAtom,
} from '../ui/EERulesPageState';

let requestId = 0;

const clampPage = (page: number, total: number, pageSize: number) => {
  if (total === 0) return 0;
  return Math.min(page, Math.ceil(total / pageSize) - 1);
};

const showLoadError = () => toast(translateBase(BaseLocaleKey.Error), makeToastKOMoodConfig());

export const cmEditorEERulesLoadEeWordsList = async () => {
  const actualId = ++requestId;
  cmEditorEERulesIsLoadingAtom.set(true);

  try {
    const isCheckBible = cmEditorEERulesIsCheckBibleAtom.get();
    const pageSize = cmEditorEERulesPageSizeAtom.get();
    const { total, pageFirstWords } = await cmEditorClientTsjrpcMethods.prepareEeWordsList({ isCheckBible, pageSize });
    if (actualId !== requestId) return;

    const page = clampPage(cmEditorEERulesCurrentPageAtom.get(), total, pageSize);
    cmEditorEERulesCandidatesTotalAtom.set(total);
    cmEditorEERulesPageFirstWordsAtom.set(pageFirstWords);
    cmEditorEERulesCurrentPageAtom.set(page);
    cmEditorEERulesPageWordsAtom.set([]);

    const { words } = await cmEditorClientTsjrpcMethods.takeEeWordsPage({ page, pageSize, isCheckBible });
    if (actualId !== requestId) return;
    cmEditorEERulesPageWordsAtom.set(words);
  } catch (_error) {
    if (actualId === requestId) showLoadError();
  } finally {
    if (actualId === requestId) cmEditorEERulesIsLoadingAtom.set(false);
  }
};

export const cmEditorEERulesLoadEeWordsPage = async (page: number) => {
  const actualId = ++requestId;
  cmEditorEERulesIsLoadingAtom.set(true);

  try {
    const { words } = await cmEditorClientTsjrpcMethods.takeEeWordsPage({
      page,
      pageSize: cmEditorEERulesPageSizeAtom.get(),
      isCheckBible: cmEditorEERulesIsCheckBibleAtom.get(),
    });
    if (actualId !== requestId) return;
    cmEditorEERulesCurrentPageAtom.set(page);
    cmEditorEERulesPageWordsAtom.set(words);
  } catch (_error) {
    if (actualId === requestId) showLoadError();
  } finally {
    if (actualId === requestId) cmEditorEERulesIsLoadingAtom.set(false);
  }
};
