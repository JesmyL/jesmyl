import { translateBase } from '#basis/locale';
import { Badge } from '#shared/components/ui/badge';
import { Button } from '#shared/components/ui/button';
import { ButtonGroup } from '#shared/components/ui/button-group';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { DropdownItem } from '#shared/ui/dropdown/Dropdown.model';
import { CmEditorEERulesWord } from '$cm+editor/features/e-e-rules';
import { useMemo } from 'react';
import { EeStorePack } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { useEeWordsSlice } from '$cm+editor/shared/lib/useEeWordsSlice';

type Props = {
  words: string[];
  pageFirstWords: string[];
  total: number;
  candidatesTotal: number;
  pageSize: number;
  currentPage: number;
  onPageSelect: (page: number) => void;
  setPageSize: (size: number) => void;
  editedWordsRef: { current: EeStorePack };
  setEditedWords: (setter: (words: EeStorePack) => EeStorePack) => void;
  ignoredWordsSetRef: { current: Set<string> };
  sharedWords: EeStorePack;
};

export const CmEditorEERulesPageList = ({
  words,
  pageFirstWords,
  total,
  candidatesTotal,
  pageSize,
  currentPage,
  onPageSelect,
  setPageSize,
  editedWordsRef,
  setEditedWords,
  ignoredWordsSetRef,
  sharedWords,
}: Props) => {
  const slice = useEeWordsSlice(words);
  const eeStore = useMemo(() => ({ ...slice, ...sharedWords }), [slice, sharedWords]);
  const percent = candidatesTotal ? ` (${((total / candidatesTotal) * 100).toFixed(3)}%)` : '';

  return (
    <>
      <ButtonGroup.Root className="my-3">
        {[10, 30, 50, 100].map(size => (
          <Button
            key={size}
            disabled={pageSize === size}
            onClick={() => setPageSize(size)}
          >
            {size}
          </Button>
        ))}
      </ButtonGroup.Root>
      <Badge className="mr-2 mb-2">
        {translateBase(BaseLocaleKey.Word)}: {total} / {candidatesTotal}
        {percent}
      </Badge>
      <Dropdown
        id={currentPage}
        onSelect={({ id }) => onPageSelect(id)}
        items={pageFirstWords.map(
          (title, page): DropdownItem<number> => ({
            title,
            id: page,
            disabled: currentPage === page,
          }),
        )}
      />
      {words.map(word => (
        <CmEditorEERulesWord
          key={word}
          word={word}
          setEditedWords={setEditedWords}
          ignoredWordsSetRef={ignoredWordsSetRef}
          eeStore={eeStore}
          editedWordsRef={editedWordsRef}
        />
      ))}
    </>
  );
};
