import { translateEditorBase } from '#basis/locale';
import { useActualRef } from '#shared/lib/hooks/useActualRef';
import { cmEditorIDB } from '$cm+editor/shared/state/cmEditorIDB';
import { sharedEeWordsAtom } from '$cm+editor/shared/state/eeWords';
import { PageCmEditorContainer } from '$cm+editor/shared/ui/PageCmEditorContainer';
import { useAtomValue } from 'atomaric';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { objectKeys } from 'shared/utils/object.utils';
import { useEeWordsTotal } from '$cm+editor/shared/lib/useEeWordsSlice';
import { CmEditorEERulesPageContent } from './EERulesPageContent';
import { CmEditorEERulesPageHead } from './EERulesPageHead';
import {
  cmEditorEERulesCandidatesTotalAtom,
  cmEditorEERulesCurrentPageAtom,
  cmEditorEERulesEditedWordsAtom,
  cmEditorEERulesInitAtoms,
  cmEditorEERulesIsCheckBibleAtom,
  cmEditorEERulesIsLoadingAtom,
  cmEditorEERulesPageFirstWordsAtom,
  cmEditorEERulesPageSizeAtom,
  cmEditorEERulesPageWordsAtom,
} from './EERulesPageState';

export const CmEditorEERulesPage = () => {
  cmEditorEERulesInitAtoms();

  const pageSize = useAtomValue(cmEditorEERulesPageSizeAtom);
  const currentPage = useAtomValue(cmEditorEERulesCurrentPageAtom);
  const isCheckBible = useAtomValue(cmEditorEERulesIsCheckBibleAtom);
  const pageWords = useAtomValue(cmEditorEERulesPageWordsAtom);
  const pageFirstWords = useAtomValue(cmEditorEERulesPageFirstWordsAtom);
  const candidatesTotal = useAtomValue(cmEditorEERulesCandidatesTotalAtom);
  const isLoading = useAtomValue(cmEditorEERulesIsLoadingAtom);
  const sharedWords = useAtomValue(sharedEeWordsAtom);
  const total = useEeWordsTotal();

  const editedWordsRef = useActualRef(useAtomValue(cmEditorEERulesEditedWordsAtom));
  const ignoredWordsSetRef = useActualRef(cmEditorIDB.useValue.ignoredEESet());

  const editedWords = objectKeys(editedWordsRef.current);

  return (
    <PageCmEditorContainer
      className="e-e-rules-editor"
      headTitle={translateEditorBase(EditorLocaleKey.CmEditorYoYeRules)}
      head={
        <CmEditorEERulesPageHead
          editedWords={editedWords}
          editedWordsRef={editedWordsRef}
          onSuccess={() => cmEditorEERulesEditedWordsAtom.set({})}
        />
      }
      content={
        <CmEditorEERulesPageContent
          isCheckBible={isCheckBible}
          pageSize={pageSize}
          currentPage={currentPage}
          total={total}
          pageWords={pageWords}
          pageFirstWords={pageFirstWords}
          candidatesTotal={candidatesTotal}
          isLoading={isLoading}
          editedWordsRef={editedWordsRef}
          ignoredWordsSetRef={ignoredWordsSetRef}
          sharedWords={sharedWords}
        />
      }
    />
  );
};
