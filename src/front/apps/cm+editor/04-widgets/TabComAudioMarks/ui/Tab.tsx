import { translateBase, translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { ButtonGroup } from '#shared/components/ui/button-group';
import { scrollIntoViewOfContainer } from '#shared/lib/utils';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { makeToastKOMoodConfig, Modal } from '#shared/ui/modal';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom } from '$cm+editor/entities/com-audio';
import { CmEditorComAudioMarksRedactorOpenTimeConfiguratorModalInner } from '$cm+editor/features/com-audio';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComExternalsClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useCmComAudioMarkChanging } from '$cm+editor/shared/lib/useCmComAudioMarkChanging';
import { cmComEditorAudioMarksEditPacksAtom, startCmComAudioMarkDirectChange } from '$cm+editor/shared/state/com';
import {
  CmAudioMarkControlButtonsContext,
  cmBroadcastCurrentNameSpaceiAtom,
  CmBroadcastShowNlNameSpaceSelector,
  CmComAudioPlayer,
  cmComAudioPlayerIsFromPlayerPageAtom,
  CmComAudioPlayerMarksMovers,
  cmComAudioPlayerSwitchIsPlay,
  cmComAudioPlayerUpdateCurrentTime,
  cmComAudioPlayerUpdatePlaybackRate,
  takeCmComAudioPlayerCurrentTime,
  useCmAudioMarkControlButtonsContext,
  useCmComMarkTextValuesMaker,
} from '$cm/ext';
import styled from '@emotion/styled';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { atom, useAtomValue } from 'atomaric';
import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import {
  CmAudioTail,
  CmComAudioMarkPackTime,
  CmComAudioMarkSelector,
  CmComOrderWidNever,
  CmComTextReplacementScope,
} from 'shared/api';
import { Bool } from 'shared/enums';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { TextCase } from 'shared/model/common';
import { convertSecondsInStrTime, iife, wait } from 'shared/utils';
import { checkIsNil, checkIsNotNil, checkIsString } from 'shared/utils/checkIs';
import { makeCmComTextInnerHtmlProp } from 'shared/utils/cm/com/const';
import {
  takeCmBroadcastMonolineSlideBoundIds,
  takeCmBroadcastMonolineSlideByStrId,
} from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';
import { takeCmPhantomBaseSlide } from 'shared/utils/cm/com/takeCmPhantomBaseSlide.utils';
import {
  convertCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineId,
} from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { lazyInit } from 'shared/utils/lazyInit';
import { arrayByLength, forEachObjectEntries } from 'shared/utils/object.utils';
import { toast } from 'sonner';
import { twMerge } from 'tailwind-merge';
import { takeCmEditorTabComAudioMarksOtherNameSpaceiIndex } from '../lib/takeCmEditorTabComAudioMarksOtherNameSpaceiIndex.utils';
import { useCmEditorTabComAudioMarksMissingSlideIds } from '../lib/useCmEditorTabComAudioMarksMissingSlideIds';
import { CmEditorTabComAudioMarksShowSlideListButton } from './ShowSlideListButton';

const preSwitchTimeAtom = lazyInit(() => atom(-1, 'cm+editor:comAudioPreSwitchTime'));
const pinTimeAtom = lazyInit(() => atom<CmComAudioMarkPackTime | null>(null));
const playbackRateAtom = lazyInit(() => atom(1));

export const CmEditorTabComAudioMarks = iife(() => {
  const Child = ({ ccom }: { ccom: EditableCom }) => {
    const navigate = useNavigate();
    const nameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);
    const { src: editSrc } = useSearch({ from: '/cm/edit/coms/$comw/$tab/' });
    const { slideIdTimeSetDict, markTimes } = useCmComMarkTextValuesMaker(
      ccom,
      editSrc,
      TextCase.AsIs,
      undefined,
      CmComTextReplacementScope.TrackSlides,
      editSrc,
    );
    const pinTime = useAtomValue(pinTimeAtom());
    const playbackRate = useAtomValue(playbackRateAtom());

    const setEditSrc = useCallback(
      (src: CmAudioTail | nil) =>
        navigate({
          to: '.',
          replace: true,
          search: prev => {
            if (src != null) return { ...(prev as object), src } as object;

            const nextSearch = { ...prev };
            delete nextSearch.src;

            return nextSearch;
          },
        }),
      [navigate],
    );

    useEffect(() => {
      cmComAudioPlayerUpdatePlaybackRate(playbackRate);
    }, [playbackRate]);

    useEffect(() => {
      let isCancelled = false;

      const scroll = async () => {
        await wait(100);
        if (isCancelled) return;

        for (const timer of arrayByLength(10, () => 10)) {
          const elem = document.querySelector(`[data-cancel-button],[com-audio-mark-time-selector="${pinTime}"]`);

          if (elem) {
            scrollIntoViewOfContainer(elem, 'auto', true);
            break;
          }
          await wait(timer);
          if (isCancelled) return;
        }
      };

      scroll();

      return () => {
        isCancelled = true;
      };
    }, [pinTime]);

    const { controls: audioMarkButtons, slides } = useCmAudioMarkControlButtonsContext() ?? {};
    const phantomIds = slides?.phantomIds;
    const realSlides = useMemo(
      () => slides?.slides?.filter(slide => !phantomIds?.has(slide.id)) ?? [],
      [phantomIds, slides],
    );
    const { missingSlideIds, completeSlideIds } = useCmEditorTabComAudioMarksMissingSlideIds(ccom.wid, realSlides);

    const renderedSlideIds = useMemo(
      () => new Set(slides?.slides?.filter(slide => slide.ord.wid !== CmComOrderWidNever).map(slide => slide.id) ?? []),
      [slides],
    );

    const anchorSlideId = useMemo(() => {
      if (checkIsNil(pinTime)) return null;

      const slideIdByTime = new Map<CmComAudioMarkPackTime, CmBroadcastMonolineSlide['id']>();
      forEachObjectEntries(slideIdTimeSetDict, (slideId, times) => {
        if (!renderedSlideIds.has(slideId)) return;
        times?.forEach(time => slideIdByTime.set(time, slideId));
      });

      if (slideIdByTime.has(pinTime)) return null;

      const anchorTime = markTimes.findLast(time => time < pinTime && slideIdByTime.has(time));

      return checkIsNotNil(anchorTime) ? (slideIdByTime.get(anchorTime) ?? null) : null;
    }, [markTimes, pinTime, renderedSlideIds, slideIdTimeSetDict]);

    const addTime = (value: CmComAudioMarkSelector, ns: number | nil) => {
      if (!editSrc || takeCmComAudioPlayerCurrentTime() < 0.001) {
        toast(translateEditorBase(EditorLocaleKey.CmEditorComNotPlayed), makeToastKOMoodConfig());
        return;
      }

      let fixedTime = +takeCmComAudioPlayerCurrentTime().toFixed(2);
      if (!findInctorrectTime(fixedTime)) fixedTime += 0.01;

      cmComEditorAudioMarksEditPacksAtom.do.putMarks(ccom.wid, editSrc, {
        [fixedTime]: { sel: value, ns },
      });
      scrollToNewAudioMark(fixedTime);
    };

    useEffect(() => {
      if (ccom.audio?.length) {
        if (editSrc == null || !ccom.audio.includes(editSrc)) setEditSrc(ccom.audio[0]);
        return;
      }

      if (editSrc != null) setEditSrc(null);
    }, [ccom.audio, editSrc, setEditSrc]);

    return (
      <div className="mt-10">
        <ButtonGroup.Root className="mb-10">
          {ccom.audio &&
            ccom.audio.length > 1 &&
            ccom.audio.map((src, i) => (
              <Button
                key={i}
                variant={src === editSrc ? 'secondary' : 'link'}
                onClick={() => setEditSrc(src)}
              >
                {i + 1}
              </Button>
            ))}
        </ButtonGroup.Root>

        <CmEditorTabComAudioMarksShowSlideListButton
          ccom={ccom}
          src={editSrc}
        />
        {editSrc && (
          <>
            <CmComAudioPlayer
              className="-mx-2 w-[100vw] mb-20 sticky top-8! bg-x1 pb-5"
              links={editSrc}
              addRender={src => (
                <div className="flex gap-5 w-full">
                  <Button
                    icon="PlusSign"
                    onMouseDown={() => addTime(convertSecondsInStrTime(takeCmComAudioPlayerCurrentTime()), null)}
                  />
                  <CmComAudioPlayerMarksMovers
                    src={src}
                    com={ccom}
                    repeatButtonClassName="max-w-[calc(100cqw-288px)]"
                    preSwitchTimeAtom={preSwitchTimeAtom()}
                  />
                  <Dropdown
                    id={playbackRate}
                    items={[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map(num => ({ id: num, title: num.toFixed(1) }))}
                    onSelectId={playbackRateAtom().set}
                    hiddenArrow
                  />
                </div>
              )}
            />

            <Button
              icon="SearchFocus"
              onClick={() => {
                const time = markTimes.findLast(findInctorrectTime);
                if (!time) {
                  toast(translateEditorBase(EditorLocaleKey.CmEditorNoIncorrectTime));
                  return;
                }

                cmComAudioPlayerIsFromPlayerPageAtom.set(false);
                cmComAudioPlayerUpdateCurrentTime(time);
                cmComAudioPlayerSwitchIsPlay(true);
              }}
            />

            {audioMarkButtons?.afterIdDict.before}

            {slides?.slides?.map(({ text, id, ord, linei, repeati, samei, ids }) => {
              if (ord.wid === CmComOrderWidNever) return;
              const selector = makeCmBroadcastMonolineSlideOrdLineId(ord.wid, linei, repeati, samei);

              return (
                <div
                  key={id}
                  className={twMerge(
                    'mt-10',
                    phantomIds?.has(id) && 'italic opacity-70',
                    repeati && '*:underline',
                    repeati > 1 && '*:decoration-double',
                  )}
                >
                  {checkIsNil(pinTime) ? (
                    <>
                      <Button
                        icon="PlusSign"
                        onMouseDown={() => addTime(selector, nameSpacei)}
                        className={
                          missingSlideIds.has(id) ? 'bg-xKO!' : completeSlideIds.has(id) ? 'bg-xOK! text-x2' : 'bg-x2!'
                        }
                      />
                      <div className="flex flex-wrap gap-x-1 gap-y-3 my-3">{audioMarkButtons?.idDict[id]}</div>
                    </>
                  ) : slideIdTimeSetDict[id]?.has(pinTime) || id === anchorSlideId ? (
                    <Button
                      icon="Cancel01"
                      className="text-xKO"
                      data-cancel-button=""
                      onClick={pinTimeAtom().reset}
                    />
                  ) : (
                    <Button
                      icon="PinLocation01"
                      onClick={() => {
                        const done = startCmComAudioMarkDirectChange(pinTime);
                        cmEditComExternalsClientTsjrpcMethods
                          .updateAudioMarks_v3({
                            comw: ccom.wid,
                            src: editSrc,
                            time: pinTime,
                            sel: { sel: selector, ns: phantomIds?.has(id) ? nameSpacei : null },
                          })
                          .then(pinTimeAtom().reset)
                          .finally(done);
                      }}
                    />
                  )}
                  <div
                    className={twMerge('white-pre', ord.isChBlock() && 'text-x7')}
                    {...makeCmComTextInnerHtmlProp(text)}
                  />

                  {audioMarkButtons &&
                    Array.from(new Set([id, ...ids])).map(afterId => audioMarkButtons.afterIdDict[afterId])}
                </div>
              );
            })}

            <Modal openAtom={cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom}>
              {time => (
                <CmEditorComAudioMarksRedactorOpenTimeConfiguratorModalInner
                  time={time}
                  com={ccom}
                  src={editSrc}
                  pinTimeAtom={pinTimeAtom()}
                />
              )}
            </Modal>
          </>
        )}
      </div>
    );
  };

  return ({ ccom }: { ccom: EditableCom }) => {
    const nameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);
    const com = useMemo(() => {
      if (nameSpacei) {
        //
      }
      return new EditableCom(ccom.top, null, null, Bool.False);
    }, [ccom.top, nameSpacei]);
    const nameSpaceTitleList = [
      translateBase(BaseLocaleKey.CmBroadcastFive),
      translateBase(BaseLocaleKey.CmBroadcastDuo),
    ];

    const pinTime = useAtomValue(pinTimeAtom());
    const [isShowOtherMarks, setIsShowOtherMarks] = useState(false);
    const key = `${nameSpacei}-${isShowOtherMarks}`;
    const { src: editSrc } = useSearch({ from: '/cm/edit/coms/$comw/$tab/' });
    // ????? показывается только для меток, не привязанных ни к одной из двух разбивок (проверка slide.id и slide.ids)
    const nameSpaceSlides = useMemo(() => {
      const expandLines = com.makeExpandLines(TextCase.AsIs, {
        scope: CmComTextReplacementScope.TrackSlides,
        tail: editSrc ?? null,
      });
      const originalExpandLines = com.makeExpandLines(TextCase.AsIs);

      return [0, 1].map(nli => com.makeExpandSlides(nli, true, TextCase.AsIs, expandLines, originalExpandLines));
    }, [com, editSrc]);
    const outerBoundSlideIds = useMemo(() => {
      const boundIds = new Set<CmBroadcastMonolineSlideOrdStrId>();

      nameSpaceSlides.forEach((slides, nli) => {
        if (nli === nameSpacei) return;
        takeCmBroadcastMonolineSlideBoundIds(slides).forEach(id => boundIds.add(id));
      });

      return boundIds;
    }, [nameSpacei, nameSpaceSlides]);
    const editPacks = useAtomValue(cmComEditorAudioMarksEditPacksAtom);
    const pendingMarks = checkIsNotNil(editSrc) ? editPacks[ccom.wid]?.[editSrc] : null;
    const isMarkChanging = useCmComAudioMarkChanging(ccom.wid, editSrc);

    return (
      <CmAudioMarkControlButtonsContext
        key={key}
        com={com}
        isNeedCompute
        isUsePhantomSlides
        pendingMarks={pendingMarks}
        outerBoundSlideIds={outerBoundSlideIds}
        preTimeAtom={preSwitchTimeAtom()}
        mapNode={(playNode, time, sel, isUnknownMark, isPending, ns) => {
          const selStrId = checkIsString(sel) ? '' : convertCmBroadcastMonolineSlideOrdLineId(sel);
          const isPhantomRepeat =
            selStrId !== '' &&
            !checkIsString(sel) &&
            ns === nameSpacei &&
            (sel[2] ?? 0) > 0 &&
            nameSpaceSlides.every(list => checkIsNil(takeCmBroadcastMonolineSlideByStrId(list, selStrId))) &&
            nameSpaceSlides.some(list => checkIsNotNil(takeCmPhantomBaseSlide(list, sel)));
          let innerNode: ReactNode = (
            <>
              {pinTime === time ? (
                <Button
                  icon="Cancel01"
                  className="text-xKO"
                  data-cancel-button=""
                  onClick={pinTimeAtom().reset}
                />
              ) : checkIsNotNil(pinTime) || !time ? (
                <Button
                  icon="PinLocation02"
                  onClick={() => pinTimeAtom().set(time)}
                />
              ) : (
                <ButtonWithMeta
                  icon={isPending || isMarkChanging(time) ? 'Loading03' : isPhantomRepeat ? 'HelpSquare' : 'Settings01'}
                  data-meta={time}
                  meta-dot-pos={findInctorrectTime(time) ? 'x' : '.'}
                  onClick={() => cmEditorComAudioMarksRedactorOpenTimeConfiguratorAtom.set(time)}
                />
              )}
            </>
          );

          if (isUnknownMark && !isPhantomRepeat) {
            const otherNlIndex = selStrId
              ? takeCmEditorTabComAudioMarksOtherNameSpaceiIndex(nameSpaceSlides, nameSpacei, selStrId, ns)
              : -1;

            if (otherNlIndex > -1) {
              innerNode = isShowOtherMarks && (
                <span className="text-x7">
                  {nameSpaceTitleList[otherNlIndex] || translateEditorBase(EditorLocaleKey.CmEditorOtherSet)}
                </span>
              );
            } else {
              innerNode = (
                <>
                  <span className="text-xKO">?????</span>
                  {innerNode}
                </>
              );
            }
          }

          return (
            innerNode && (
              <div
                key={time}
                className="flex flex-col gap-2 my-3 items-center"
              >
                {playNode}
                {innerNode}
              </div>
            )
          );
        }}
      >
        <div className="mt-10">
          <CmBroadcastShowNlNameSpaceSelector />
          <IconCheckbox
            checked={isShowOtherMarks}
            onChange={setIsShowOtherMarks}
            postfix={translateEditorBase(EditorLocaleKey.CmEditorShowOtherMarks)}
          />
        </div>

        <Child
          key={key}
          ccom={com}
        />
      </CmAudioMarkControlButtonsContext>
    );
  };
});

const ButtonWithMeta = styled(Button)<{ 'data-meta': string | number; 'meta-dot-pos': string | und }>`
  position: relative;
  margin-inline: 0.2em;

  &:not([meta-dot-pos='.']):before {
    color: red;
    font-size: 1em;
  }

  &:before {
    content: attr(data-meta);
    position: absolute;
    right: 0;
    bottom: -0.7em;
    font-size: 0.8em;
  }
`;

const findInctorrectTime = (time: number) => Math.round(time * 100) % 10 !== 0;

const scrollToNewAudioMark = async (time: number) => {
  await wait(100);

  for (const timer of arrayByLength(10, () => 10)) {
    const elem = document.querySelector(`[com-audio-mark-time-selector="${time}"]`);

    if (elem) {
      scrollIntoViewOfContainer(elem, 'auto', true);
      break;
    }
    await wait(timer);
  }
};
