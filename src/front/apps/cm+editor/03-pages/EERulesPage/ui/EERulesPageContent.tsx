import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { Modal } from '#shared/ui/modal';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { StyledLoadingSpinner } from '#shared/ui/the-icon/IconLoading';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { CmEditorEERulesWordSearchModalInner } from '$cm+editor/features/e-e-rules';
import { EeStorePack } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { cmEditorEERulesLoadEeWordsList, cmEditorEERulesLoadEeWordsPage } from '../lib/loadEeWords';
import { CmEditorEERulesPageList } from './EERulesPageList';
import {
  cmEditorEERulesEditedWordsAtom,
  cmEditorEERulesIsCheckBibleAtom,
  cmEditorEERulesIsOpenSearchWordAtom,
  cmEditorEERulesPageSizeAtom,
} from './EERulesPageState';

type Props = {
  isCheckBible: boolean;
  pageSize: number;
  currentPage: number;
  total: number;
  pageWords: string[];
  pageFirstWords: string[];
  candidatesTotal: number;
  isLoading: boolean;
  editedWordsRef: { current: EeStorePack };
  ignoredWordsSetRef: { current: Set<string> };
  sharedWords: EeStorePack;
};

export const CmEditorEERulesPageContent = ({
  isCheckBible,
  pageSize,
  currentPage,
  total,
  pageWords,
  pageFirstWords,
  candidatesTotal,
  isLoading,
  editedWordsRef,
  ignoredWordsSetRef,
  sharedWords,
}: Props) => (
  <>
    <div className="flex gap-2">
      <Button
        className="m-2"
        onClick={cmEditorEERulesLoadEeWordsList}
      >
        {translateEditorBase(EditorLocaleKey.CmEditorCheck)}
      </Button>
      <TheIconButton
        icon="SearchVisual"
        onClick={cmEditorEERulesIsOpenSearchWordAtom.do.toggle}
      />
    </div>
    <IconCheckbox
      postfix={translateEditorBase(EditorLocaleKey.CmEditorIncludeBibleWords)}
      checked={isCheckBible}
      disabled={isLoading}
      onChange={cmEditorEERulesIsCheckBibleAtom.set}
    />
    {isLoading ? (
      <StyledLoadingSpinner icon="Loading03" />
    ) : (
      !pageWords.length || (
        <CmEditorEERulesPageList
          words={pageWords}
          pageFirstWords={pageFirstWords}
          total={total}
          candidatesTotal={candidatesTotal}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageSelect={cmEditorEERulesLoadEeWordsPage}
          setPageSize={size => {
            cmEditorEERulesPageSizeAtom.set(size);
            cmEditorEERulesLoadEeWordsList();
          }}
          editedWordsRef={editedWordsRef}
          setEditedWords={cmEditorEERulesEditedWordsAtom.set}
          ignoredWordsSetRef={ignoredWordsSetRef}
          sharedWords={sharedWords}
        />
      )
    )}

    <Modal openAtom={cmEditorEERulesIsOpenSearchWordAtom}>
      <CmEditorEERulesWordSearchModalInner
        setEditedWords={cmEditorEERulesEditedWordsAtom.set}
        ignoredWordsSetRef={ignoredWordsSetRef}
        editedWordsRef={editedWordsRef}
      />
    </Modal>
  </>
);
