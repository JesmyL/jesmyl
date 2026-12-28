import { translateBase } from '#basis/locale';
import { useDebounceValue } from '#shared/lib/hooks/useDebounceValue';
import { FullContent } from '#shared/ui/fullscreen-content/FullContent';
import { LoadIndicatedContent } from '#shared/ui/load-indicated-content/LoadIndicatedContent';
import {
  PageContainerConfigurer,
  StyledPhaseContainerConfigurerContent,
  StyledPhaseContainerConfigurerHead,
} from '#shared/ui/phase-container/PageContainerConfigurer';
import { CmComAudioPlayer, cmComAudioPlayerPlaySrcAtom } from '$cm/entities/com-audio-player';
// eslint-disable-next-line cm_entities_import-deep-checker/check
import { cmComAudioPlayerHeaderStickyCss } from '$cm/entities/com-audio-player/style/com-player';
import { CmComFaceBottomCaption, CmComFaceList } from '$cm/entities/com-face';
import { CmComSetListLimitsExtracterContext } from '$cm/entities/index';
import { CmComWithComListSearchFilterInput } from '$cm/ext';
import { CmComRatingSortedComList } from '$cm/features/com';
import { takeCatTermAtom } from '$cm/shared/lib/Cat';
import styled from '@emotion/styled';
import { FileRoutesByPath } from '@tanstack/react-router';
import { Atom, atom, useAtomValue } from 'atomaric';
import { ReactNode, useEffect, useRef } from 'react';
import { CmCatWid, CmComWid } from 'shared/api';
import type { CmCat } from 'shared/const/cm/Cat';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { emptyFunc } from 'shared/utils';

interface Props {
  icat: CmCat | nil;
  topNodeRender?: (term: string) => ReactNode;
  comsCount: number;
  backButtonPath?: keyof FileRoutesByPath;
  withoutBackButton?: boolean;
  comws: CmComWid[];
  /** Хвост строки списка композиций: либо функция рендера описания, либо набор меток; при отсутствии значения по умолчанию применяется FavouriteButtons. */
  comDescription?: Parameters<typeof CmComFaceList>[0]['comDescription'];
}

let isOpenRatingSortedComsAtom: Atom<boolean>;

export const CmCatPage = (props: Props) => {
  isOpenRatingSortedComsAtom ??= atom(false);

  const termAtom = takeCatTermAtom(props.icat?.wid ?? CmCatWid.all);
  const term = useAtomValue(termAtom);
  const debouncedTerm = useDebounceValue(term);
  const isHidden = props.icat?.isHidden ?? false;

  const setComListLimitsExtracterRef = useRef<(start: number | nil, finish: number | nil) => void>(emptyFunc);
  const listRef = useRef<HTMLDivElement>(null);
  const categoryTitleRef = useRef<HTMLDivElement>(null);
  const playComSrc = useAtomValue(cmComAudioPlayerPlaySrcAtom);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [debouncedTerm]);

  useEffect(() => {
    if (term.length !== 1) return;
    setComListLimitsExtracterRef.current(0, 50);
  }, [term.length]);

  return (
    <LoadIndicatedContent isLoading={!props.icat}>
      <CmComWithComListSearchFilterInput
        comws={props.comws}
        termAtom={termAtom}
        isHidden={isHidden}
      >
        {({ inputNode, catNumberSearch, limitedComs, foundComsLength }) => {
          return (
            <StyledCatPhaseContainer
              className="cat-content"
              withoutBackButton={props.withoutBackButton}
              headClass="flex between w-full"
              backButtonPath={props.backButtonPath}
              onMoreClick={isOpenRatingSortedComsAtom.do.toggle}
              head={inputNode}
              contentRef={listRef}
              content={
                props.icat && (
                  <>
                    {playComSrc && (
                      <CmComAudioPlayer
                        className="fixed top-[calc(var(--header-height)+var(--safe-top))] w-full z-20 -ml-2"
                        links={playComSrc}
                      />
                    )}
                    {props.topNodeRender?.(term)}
                    <div
                      className="flex between sticky list-title"
                      ref={categoryTitleRef}
                    >
                      <div>{props.icat.name}:</div>
                      <div>{translateBase(BaseLocaleKey.FromOf, { f: foundComsLength, o: props.comsCount })}</div>
                    </div>
                    <div className="com-list">
                      <CmComSetListLimitsExtracterContext
                        key={+!term}
                        value={setComListLimitsExtracterRef}
                      >
                        {catNumberSearch && (
                          <CmComFaceList
                            isPutCcomFaceOff={!!term}
                            list={catNumberSearch.comws}
                            comDescription={com => (
                              <CmComFaceBottomCaption className="text-x7/50">
                                {catNumberSearch.descriptions[com.w]}
                              </CmComFaceBottomCaption>
                            )}
                          />
                        )}
                        <CmComFaceList
                          isPutCcomFaceOff={!!term}
                          list={limitedComs}
                          comDescription={props.comDescription}
                        />
                      </CmComSetListLimitsExtracterContext>
                    </div>

                    <FullContent
                      openAtom={isOpenRatingSortedComsAtom}
                      closable
                      containerClassName="pt-0"
                    >
                      <CmComRatingSortedComList comws={props.comws} />
                    </FullContent>
                  </>
                )
              }
            />
          );
        }}
      </CmComWithComListSearchFilterInput>
    </LoadIndicatedContent>
  );
};

const StyledCatPhaseContainer = styled(PageContainerConfigurer)`
  .list-title {
    cursor: ns-resize;
  }

  ${StyledPhaseContainerConfigurerHead} {
    width: 100%;
  }

  ${StyledPhaseContainerConfigurerContent} {
    padding-top: 0;
    &:has(.composition-player) {
      margin-top: 30px;
      height: calc(var(--content-height) - 30px);
    }
  }

  .later-com-list {
    &.hidden {
      display: none;
    }
  }

  .com-list {
    min-height: 110%;
  }

  ${cmComAudioPlayerHeaderStickyCss}
`;
