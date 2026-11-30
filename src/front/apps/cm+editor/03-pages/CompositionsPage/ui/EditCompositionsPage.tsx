import { SearchMode, searchModeAtom, smartSearchComDescriptionsAtom } from '#basis/state/isNumberSearchAtom';
import { BottomPopup } from '#shared/ui/popup/bottom-popup/BottomPopup';
import { CmEditorComListEditMore } from '$cm+editor/features/com';
import { CmEditorSmartSearchFilterSelector } from '$cm+editor/shared/ui/CmEditorSmartSearchFilterSelector';
import { PageCmEditorContainer } from '$cm+editor/shared/ui/PageCmEditorContainer';
import { CmComFaceLikeMark } from '$cm/entities/com-face';
import { CmComFaceList, CmComWithComListSearchFilterInput, useCmComAllWidList } from '$cm/ext';
import { useNavigate } from '@tanstack/react-router';
import { Atom, atom, useAtomValue } from 'atomaric';
import { useEffect, useRef, useState } from 'react';
import { IExportableCom } from 'shared/api';

let termAtom: Atom<string>;

export const CmEditorCompositionsPage = () => {
  termAtom ??= atom('');

  const comws = useCmComAllWidList();
  const [isOpenMorePopup, setIsOpenMorePopup] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const term = useAtomValue(termAtom);
  const comDescriptions = useAtomValue(smartSearchComDescriptionsAtom);
  const searchMode = useAtomValue(searchModeAtom);
  const navigate = useNavigate();

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, []);

  return (
    <>
      <CmComWithComListSearchFilterInput
        termAtom={termAtom}
        comws={comws}
        withSmartSearch
        smartNode={<CmEditorSmartSearchFilterSelector />}
      >
        {({ inputNode, searchedComs, catNumberSearch }) => {
          return (
            <PageCmEditorContainer
              className="edit-compositions"
              headClass="flex between w-full"
              head={inputNode}
              onMoreClick={setIsOpenMorePopup}
              contentRef={listRef}
              content={
                <>
                  {catNumberSearch && (
                    <CmComFaceList
                      isPutCcomFaceOff={!!term}
                      list={catNumberSearch.comws}
                      comDescription={com => (
                        <div className="text-[.7em] absolute -bottom-[.5em] left-[64px] text-x7/50">
                          {catNumberSearch.descriptions[com.w]}
                        </div>
                      )}
                    />
                  )}
                  <CmComFaceList
                    key={+!term}
                    list={searchedComs}
                    isPutCcomFaceOff={!!term}
                    {...(comDescriptions && searchMode === SearchMode.Smart
                      ? {
                          comDescription: (com: IExportableCom) =>
                            comDescriptions[com.w] ? (
                              <div className="text-[.7em] absolute -bottom-[.5em] left-[64px] text-x7/50">
                                {comDescriptions[com.w]}
                              </div>
                            ) : (
                              <CmComFaceLikeMark comw={com.w} />
                            ),
                        }
                      : {})}
                    importantOnClick={({ com }) => {
                      navigate({
                        to: '/cm/edit/coms/$comw/$tab',
                        params: { comw: `${com.w}`, tab: 'watch' },
                      });
                    }}
                  />
                </>
              }
            />
          );
        }}
      </CmComWithComListSearchFilterInput>
      {isOpenMorePopup && (
        <BottomPopup onClose={setIsOpenMorePopup}>
          <CmEditorComListEditMore onClose={setIsOpenMorePopup} />
        </BottomPopup>
      )}
    </>
  );
};
