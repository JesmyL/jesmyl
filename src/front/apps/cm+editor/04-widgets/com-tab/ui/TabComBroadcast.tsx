import { translateEditorBase } from '#basis/locale';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { Button } from '#shared/components';
import { propsOfClicker } from '#shared/lib/clicker/propsOfClicker';
import { FullContent } from '#shared/ui/fullscreen-content/FullContent';
import { WithAtom } from '#shared/ui/WithAtom';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { cmBroadcastCurrentNameSpaceiAtom, CmBroadcastShowNlNameSpaceSelector } from '$cm/ext';
import { makeCmEditorComTabBroadcastDiffLineWordSegmentsByTotalLinei } from '../sub-ui/BroadcastLineDiff.utils';
import { CmEditorComTabBroadcastLineTrackCopies } from '../sub-ui/BroadcastLineTrackCopies';
import { CmEditorComTabBroadcastRpText } from '../sub-ui/BroadcastRpText';
import { makeCmEditorComTabBroadcastDiffSlideSegmentsById } from '../sub-ui/BroadcastSlideDiff.utils';
import { makeCmEditorComTabBroadcastLineTrackCopies } from '../sub-ui/BroadcastTrackCopies.utils';
import { CmEditorComTabBroadcastTrackSelector } from '../sub-ui/BroadcastTrackSelector';
import { CmEditorComTabRpPreviewState } from './rp/lib/previewState.enum';
import { cmEditorComTabRpEmptyRules } from './rp/lib/rules';
import { useCmEditorComTabRpOptionSelection } from './rp/lib/useRpOptionSelection';
import { useCmEditorComTabRpOptionsStatuses } from './rp/lib/useRpOptionsStatuses';
import { useCmEditorComTabRpPreviewState } from './rp/lib/useRpPreviewState';
import { CmEditorComTabComBroadcastCopyNL } from './TabComBroadcastCopyNL';
import { useAtomValue } from 'atomaric';
import React, { useMemo, useState } from 'react';
import {
  CmComLinei,
  CmComNewlinerSameiZero,
  CmComNewlinerWordi,
  CmComNewlinerWordiNewLine,
  CmComNewlinerWordiNotNewLine,
  CmComTextReplacementScope,
  CmComTextSquareBracketsMode,
} from 'shared/api';
import { Bool } from 'shared/enums';
import { CmBroadcastMonolineSlideOrdStrId, CmComNewlinerSymbolFreeUpperCaseLine } from 'shared/model/cm/broadcast';
import { incrementNumber, nagativeNumber } from 'shared/utils';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmComNewlinerLineFullConfig } from 'shared/utils/cm/com/newliner';
import { squareBracketsReplacers } from 'shared/utils/cm/com/takeTextBlockIncorrects';
import { twMerge } from 'tailwind-merge';

export const CmEditorComTabComBroadcast = ({ ccom }: { ccom: EditableCom }) => {
  const nameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);
  const com = useMemo(() => {
    if (nameSpacei) {
      //
    }
    return new EditableCom(ccom.top, null, null, Bool.False);
  }, [ccom.top, nameSpacei]);

  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const { statuses } = useCmEditorComTabRpOptionsStatuses({ ccom, rules });
  const [option, setOption] = useCmEditorComTabRpOptionSelection(statuses);
  const { state } = useCmEditorComTabRpPreviewState();

  const targetHighlightMap = useState(() => new Map<Element, TimeOut>())[0];

  const { warns, slides, groups, origLineByTotalLinei, diffWordsByTotalLinei, diffSlidesById } = useMemo(() => {
    const warns: PRecord<CmBroadcastMonolineSlideOrdStrId, [className: string, text: string]> = {};
    const simpleScope = { scope: CmComTextReplacementScope.SimpleText, tail: null };
    const originalExpandLines = com.makeExpandLines(undefined);
    const simpleExpandLines = com.makeExpandLines(undefined, simpleScope);

    let manyLinesLen;
    let maxLinesLen;
    let fewLinesLen;

    if (nameSpacei === 1) {
      manyLinesLen = 3;
      maxLinesLen = 2;
      fewLinesLen = 1;
    } else {
      manyLinesLen = 5;
      maxLinesLen = 4;
      fewLinesLen = 2;
    }

    com
      .makeExpandSlides([nameSpacei], true, undefined, simpleExpandLines, originalExpandLines)
      .forEach(({ linei, lines, ord, repeati, samei }) => {
        const ordLineId = makeCmBroadcastMonolineSlideOrdLineStrId(ord.wid, linei, repeati, samei);

        if (lines.length > manyLinesLen) {
          warns[ordLineId] = ['text-x3 bg-xKO', translateEditorBase(EditorLocaleKey.ManyLines)];
        } else if (lines.length > maxLinesLen) {
          warns[ordLineId] = ['text-x1 bg-x3 opacity-50', translateEditorBase(EditorLocaleKey.MaximumLinesCount)];
        } else if (lines.length < fewLinesLen) {
          warns[ordLineId] = ['text-x3 bg-orange-500 opacity-60', translateEditorBase(EditorLocaleKey.FewLines)];
        }
      });

    const slidesScope = option
      ? option.tail
        ? { scope: CmComTextReplacementScope.TrackSlides, tail: option.tail }
        : simpleScope
      : null;

    const slides =
      state === CmEditorComTabRpPreviewState.Original
        ? com.makeExpandSlides([nameSpacei], false, undefined, originalExpandLines, originalExpandLines)
        : com.makeExpandSlides(
            [nameSpacei],
            false,
            undefined,
            slidesScope ? com.makeExpandLines(undefined, slidesScope) : undefined,
            originalExpandLines,
          );

    return {
      warns,
      slides,
      // Редактор показывает строки с простыми заменами, а кнопки переносов/слов работают по сырому тексту
      groups: com.makeExpandGroupedLines(undefined, simpleScope),
      origLineByTotalLinei: new Map(originalExpandLines.map(({ totalLinei, line }) => [totalLinei, line])),
      diffWordsByTotalLinei:
        state === CmEditorComTabRpPreviewState.Original
          ? null
          : makeCmEditorComTabBroadcastDiffLineWordSegmentsByTotalLinei(simpleExpandLines, originalExpandLines),
      diffSlidesById:
        state === CmEditorComTabRpPreviewState.Original
          ? null
          : makeCmEditorComTabBroadcastDiffSlideSegmentsById(
              slides,
              com.makeExpandSlides([nameSpacei], false, undefined, originalExpandLines, originalExpandLines),
            ),
    };
  }, [com, nameSpacei, option, state]);

  const lineTrackCopies = useMemo(
    () => makeCmEditorComTabBroadcastLineTrackCopies(com, nameSpacei, ccom.audio ?? []),
    [com, nameSpacei, ccom.audio],
  );

  const upperLinesDict: PRecord<CmComNewlinerSymbolFreeUpperCaseLine, 1> = {};

  return (
    <React.Fragment key={nameSpacei}>
      <CmBroadcastShowNlNameSpaceSelector />
      <div className="flex flex-wrap items-center gap-2">
        <CmEditorComTabBroadcastTrackSelector
          statuses={statuses}
          option={option}
          onOptionChange={setOption}
          isToggleDisabled={!rules.length}
        />
      </div>
      <CmEditorComTabComBroadcastCopyNL
        com={com}
        nameSpacei={nameSpacei}
      />
      <WithAtom init={false}>
        {openAtom => (
          <>
            <Button
              icon="Computer"
              onClick={openAtom.do.toggle}
            />
            <FullContent openAtom={openAtom}>
              {isOpen =>
                isOpen &&
                slides.map((slide, slidei) => (
                  <div
                    key={slidei}
                    className="my-5 white-pre"
                  >
                    <CmEditorComTabBroadcastRpText
                      text={slide.text}
                      segments={diffSlidesById?.get(slide.id) ?? null}
                      state={state}
                    />
                  </div>
                ))
              }
            </FullContent>
          </>
        )}
      </WithAtom>
      <div className="absolute pointers-none left-12 top-30 h-full w-53 bg-x2 opacity-25 z-0" />
      {groups.map((group, groupi) => {
        const firstGroup = group.at(0);
        let overLinesNode;

        if (firstGroup && !firstGroup.repeati && !firstGroup.ord.isAnyInherited) {
          const ord = firstGroup.ord;
          const ordNl = com.top.nl?.[nameSpacei]?.[ord.wid];
          const lineWholeConfigList = takeCmComNewlinerLineFullConfig(ordNl);
          const lines = ord.text.split('\n');

          if (lines.length < lineWholeConfigList.length)
            overLinesNode = lineWholeConfigList.map((lineConfig, lineConfigi) => {
              if (!lineConfig || lineConfigi < lines.length) return;

              return (
                <div key={lineConfigi}>
                  <Button
                    icon="Delete01"
                    className="bg-xKO! text-x3"
                    onClick={() =>
                      cmEditComClientTsjrpcMethods.removeNL_v1({
                        comw: com.wid,
                        ordw: ord.wid,
                        linei: lineConfigi as CmComLinei,
                        repeati: null,
                        spacei: nameSpacei,
                      })
                    }
                  >
                    {translateEditorBase(EditorLocaleKey.CmEditConfigStringNumber, { n: lineConfigi + 1 })}
                  </Button>
                </div>
              );
            });
        }

        return (
          <div
            key={groupi}
            className="mt-20"
          >
            {group?.map(({ line, ord, linei, repeati, totalLinei }, groupi) => {
              let samei = CmComNewlinerSameiZero;
              let prevLineId = '';

              const props = { 'solid-ord-selector': ord.wid };
              line = squareBracketsReplacers[CmComTextSquareBracketsMode.Remove](line);
              if (state === CmEditorComTabRpPreviewState.Original)
                line = squareBracketsReplacers[CmComTextSquareBracketsMode.Remove](
                  origLineByTotalLinei.get(totalLinei) ?? line,
                );
              const diffWords = diffWordsByTotalLinei?.get(totalLinei);

              const invisibleOrdClassName = ord.isVisible ? '' : '*:line-through *:decoration-xKO *:decoration-2';

              if (ord.isChBlock() || !line.trim())
                return (
                  <div
                    key={groupi}
                    className={invisibleOrdClassName}
                    {...props}
                  >
                    {diffWords && state === CmEditorComTabRpPreviewState.Diff ? (
                      <CmEditorComTabBroadcastRpText
                        text={line}
                        segments={diffWords.flat()}
                        state={state}
                      />
                    ) : (
                      line
                    )}
                  </div>
                );

              const { currentSet, ownSet, firstSet, holdSet, upperLine } = ord.makeNewlinerSets(
                [nameSpacei],
                line,
                linei,
                repeati,
              );

              const isHasSelfChanges = !!ownSet.size;
              const isFirstLine = !upperLinesDict[upperLine];
              const isSameDigitsWithHolder =
                !isFirstLine && !firstSet && new Set([1]).union(holdSet.symmetricDifference(ownSet)).size === 1;

              const cloneSet = ownSet._clone();
              cloneSet.delete(CmComNewlinerWordiNewLine);
              cloneSet.delete(CmComNewlinerWordiNotNewLine);

              upperLinesDict[upperLine] = 1;

              const renderBreakButton = (wordi: CmComNewlinerWordi, isNeedHr?: boolean) => {
                let beforeNode;
                const neWordi = -wordi as CmComNewlinerWordi;

                if (currentSet.has(neWordi) || isNeedHr) {
                  const zeroOrdLineId = makeCmBroadcastMonolineSlideOrdLineStrId(
                    ord.wid,
                    linei,
                    repeati,
                    CmComNewlinerSameiZero,
                  );

                  if (prevLineId === zeroOrdLineId) samei = incrementNumber(samei, 1);
                  else samei = CmComNewlinerSameiZero;

                  prevLineId = zeroOrdLineId;
                  const ordLineId = makeCmBroadcastMonolineSlideOrdLineStrId(ord.wid, linei, repeati, samei);

                  beforeNode = (
                    <>
                      <div className={`my-3 h-1 ${currentSet.has(neWordi) && isNeedHr ? 'bg-xKO' : 'bg-x2'}`} />

                      {warns[ordLineId] && (
                        <div className={twMerge('mb-3 text-center', warns[ordLineId][0])}>{warns[ordLineId][1]}</div>
                      )}
                    </>
                  );
                }

                return (
                  <>
                    {beforeNode}
                    <Button
                      size="sx"
                      {...(currentSet.has(neWordi) && !firstSet?.size
                        ? {
                            icon: 'MinusSignCircle',
                            className: isSameDigitsWithHolder ? 'bg-xKO! text-x6' : 'text-x6',
                          }
                        : {
                            icon: 'PlusSignCircle',
                            className: isSameDigitsWithHolder ? 'bg-xKO! text-x6' : 'text-xOK',
                          })}
                      onClick={() =>
                        cmEditComClientTsjrpcMethods.switchNLBr_v1({
                          comw: com.wid,
                          ordw: ord.wid,
                          repeati,
                          linei,
                          wordi,
                          spacei: nameSpacei,
                        })
                      }
                    />
                  </>
                );
              };

              const words = line.split(' ');
              if (words.length === 1) words.push('#');

              const lineEndChunks =
                lineTrackCopies[makeCmBroadcastMonolineSlideOrdLineStrId(ord.wid, linei, repeati, null)];
              let chunkCursor = 0;
              const renderNextChunkCopies = () => (
                <CmEditorComTabBroadcastLineTrackCopies chunk={lineEndChunks?.[chunkCursor++]} />
              );

              return (
                <React.Fragment key={groupi}>
                  <div
                    upper-line={upperLine}
                    className={twMerge(
                      'mt-5',
                      invisibleOrdClassName,
                      repeati && '*:underline',
                      repeati > 1 && '*:decoration-double',
                    )}
                    {...props}
                  >
                    {ord.isAnyInherited || !!linei || !!repeati || <div>{ord.me.header()}</div>}
                    {renderBreakButton(CmComNewlinerWordiNotNewLine, !groupi)}

                    {words.map((word, initWordi) => {
                      if (!initWordi)
                        return (
                          <Button
                            key={initWordi}
                            size="sx"
                            className={twMerge(
                              'bg-x2! has-[>svg]:px-0! px-0!',
                              isHasSelfChanges ? 'text-x8!' : 'text-x7!',
                              isFirstLine && 'underline decoration-double',
                            )}
                            {...(isHasSelfChanges
                              ? {
                                  icon: 'Delete01',
                                  onClick: () =>
                                    cmEditComClientTsjrpcMethods.removeNL_v1({
                                      comw: com.wid,
                                      ordw: ord.wid,
                                      linei,
                                      repeati,
                                      spacei: nameSpacei,
                                    }),
                                }
                              : isFirstLine
                                ? { icon: 'Play' }
                                : { icon: 'ArrowUpDouble' })}
                            {...(isFirstLine
                              ? null
                              : propsOfClicker({
                                  onCtxMenu: event => {
                                    event.preventDefault();
                                    const elem = document.querySelector(`[upper-line='${upperLine}']`);
                                    const className = 'bg-x2!';

                                    if (elem) {
                                      clearTimeout(targetHighlightMap.get(elem));
                                      const timeout = setTimeout(() => elem.classList.remove(className), 2000);
                                      targetHighlightMap.set(elem, timeout);

                                      elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                      elem.classList.add(className);
                                    }
                                  },
                                }))}
                          >
                            <CmEditorComTabBroadcastRpText
                              text={word}
                              segments={diffWords?.[initWordi] ?? null}
                              state={state}
                            />
                          </Button>
                        );

                      const wordi = (initWordi + 1) as CmComNewlinerWordi;
                      const neWordi = nagativeNumber(wordi);
                      const isHasAbsWordi = currentSet.has(wordi) || currentSet.has(neWordi);
                      cloneSet.delete(wordi);
                      cloneSet.delete(neWordi);

                      return (
                        <React.Fragment key={wordi}>
                          {isHasAbsWordi && (
                            <>
                              {currentSet.has(neWordi) && renderNextChunkCopies()}
                              <br />
                              {renderBreakButton(wordi)}
                            </>
                          )}
                          <Button
                            size="sx"
                            icon={isHasAbsWordi ? 'SquareArrowMoveLeftUp' : 'SquareArrowMoveDownLeft'}
                            className={`has-[>svg]:px-0! px-0! ${isHasAbsWordi ? `${isSameDigitsWithHolder ? 'bg-xKO! text-x6!' : 'bg-x7! text-x1!'}${isHasSelfChanges ? '' : ' opacity-50!'}` : ''}`}
                            onClick={() =>
                              cmEditComClientTsjrpcMethods.switchNLWord_v1({
                                comw: com.wid,
                                linei,
                                repeati,
                                wordi,
                                ordw: ord.wid,
                                spacei: nameSpacei,
                              })
                            }
                          >
                            <CmEditorComTabBroadcastRpText
                              text={word}
                              segments={diffWords?.[initWordi] ?? null}
                              state={state}
                            />
                          </Button>
                        </React.Fragment>
                      );
                    })}
                    {Array.from(cloneSet).map(wordi => (
                      <Button
                        key={wordi}
                        icon="Scissor01"
                        size="sx"
                        className="text-x3 bg-xKO!"
                        onClick={() =>
                          cmEditComClientTsjrpcMethods.switchNLWord_v1({
                            comw: com.wid,
                            ordw: ord.wid,
                            linei,
                            repeati,
                            wordi,
                            spacei: nameSpacei,
                          })
                        }
                      >
                        {wordi}
                      </Button>
                    ))}
                  </div>
                  {renderNextChunkCopies()}
                </React.Fragment>
              );
            })}
            {overLinesNode}
          </div>
        );
      })}
    </React.Fragment>
  );
};
