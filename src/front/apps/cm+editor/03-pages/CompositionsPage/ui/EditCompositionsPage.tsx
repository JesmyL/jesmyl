import { BottomPopup } from '#shared/ui/popup/bottom-popup/BottomPopup';
import { CmEditorComListEditMore } from '$cm+editor/features/com';
import { CmEditorSmartSearchFilterSelector } from '$cm+editor/shared/ui/CmEditorSmartSearchFilterSelector';
import { CmComWithComListSearchFilterInput } from '$cm/ext';
import { useCmComAllWidListByMod } from '$cm/entities/com';
import { Atom, atom } from 'atomaric';
import { useRef, useState } from 'react';
import { CmEditorCompositionsPageContent } from './CompositionsPageContent';

let termAtom: Atom<string>;

export const CmEditorCompositionsPage = () => {
  termAtom ??= atom('');

  const comws = useCmComAllWidListByMod();
  const [isOpenMorePopup, setIsOpenMorePopup] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <CmComWithComListSearchFilterInput
        termAtom={termAtom}
        comws={comws}
        withSmartSearch
        smartNode={<CmEditorSmartSearchFilterSelector />}
      >
        {props => (
          <CmEditorCompositionsPageContent
            {...props}
            listRef={listRef}
            onMoreClick={setIsOpenMorePopup}
          />
        )}
      </CmComWithComListSearchFilterInput>
      {isOpenMorePopup && (
        <BottomPopup onClose={setIsOpenMorePopup}>
          <CmEditorComListEditMore onClose={setIsOpenMorePopup} />
        </BottomPopup>
      )}
    </>
  );
};
