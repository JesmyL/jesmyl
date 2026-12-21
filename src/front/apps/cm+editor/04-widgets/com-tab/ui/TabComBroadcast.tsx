import { translateEditorBase } from '#basis/locale';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { Button } from '#shared/components';
import { propsOfClicker } from '#shared/lib/clicker/propsOfClicker';
import { FullContent } from '#shared/ui/fullscreen-content/FullContent';
import { WithAtom } from '#shared/ui/WithAtom';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useCmEditorComSlideChanges } from '$cm+editor/shared/lib/useCmEditorComSlideChanges';
import { useCmEditorComSrcSearchParam } from '$cm+editor/shared/lib/useCmEditorComSrcSearchParam';
import { useNlSmallWords } from '$cm+editor/shared/lib/useNlSmallWords';
import { cmBroadcastCurrentNameSpaceiAtom, CmBroadcastShowNlNameSpaceSelector } from '$cm/ext';
import { takeCmEditorComTabBroadcastNlSmallWordIndexes } from '../lib/takeCmEditorComTabBroadcastNlSmallWordIndexes.utils';
import { makeCmEditorComTabBroadcastDiffLineWordSegmentsByTotalLinei } from '../sub-ui/BroadcastLineDiff.utils';
import { CmEditorComTabBroadcastLineTrackCopies } from '../sub-ui/BroadcastLineTrackCopies';
import { CmEditorComTabBroadcastRpText } from '../sub-ui/BroadcastRpText';
import { makeCmEditorComTabBroadcastLineTrackCopies } from '../sub-ui/BroadcastTrackCopies.utils';
import { CmEditorComTabBroadcastLineSlideChangeButtons } from '../sub-ui/BroadcastLineSlideChangeButtons';
import { CmEditorComTabBroadcastLineSlideChangeMark } from '../sub-ui/BroadcastLineSlideChangeMark';
import { CmEditorComTabBroadcastSlidesPreview } from '../sub-ui/BroadcastSlidesPreview';
import { takeCmEditorComTabBroadcastLineChangePlacements } from '../sub-ui/BroadcastSlideChanges.utils';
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
  CmComTextSquareBracketsMode,
} from 'shared/api';
import { Bool } from 'shared/enums';
import { CmBroadcastMonolineSlideOrdStrId, CmComNewlinerSymbolFreeUpperCaseLine } from 'shared/model/cm/broadcast';
import { TextCase } from 'shared/model/common';
import { takeCmComSlideChangesMarks } from 'shared/utils/cm/com/takeCmComSlideChangesMarks.utils';
import { CRUDOperation } from 'shared/utils/index/utils';
import { incrementNumber, nagativeNumber } from 'shared/utils';
import { makeCmComTextInnerHtmlProp } from 'shared/utils/cm/com/const';
import { groupCmExpandLines } from 'shared/utils/cm/com/groupCmExpandLines.utils';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmComNewlinerLineFullConfig } from 'shared/utils/cm/com/newliner';
import { squareBracketsReplacers } from 'shared/utils/cm/com/takeTextBlockIncorrects';
import { takeCmComNewlinerLineSets } from 'shared/utils/cm/com/takeCmComNewlinerLineSets.utils';
import { takeCmComNamespaceLines, takeCmComNamespaceSlides } from 'shared/utils/cm/com/takeCmComNamespaceSlides.utils';
import { twMerge } from 'tailwind-merge';

export const CmEditorComTabComBroadcast = ({ ccom }: { ccom: EditableCom }) => {
  const nameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);
  const checkAccess = useCheckUserAccessRights();
  const isCanReadSlideChanges = checkAccess(AccessRightRule.CmComCorrects, CRUDOperation.R);
  const slideChanges = useCmEditorComSlideChanges(ccom.wid, ccom.mod, isCanReadSlideChanges);
  const { src: editSrc, setSrc } = useCmEditorComSrcSearchParam();
  const com = useMemo(() => new EditableCom(ccom.top, null, null, Bool.False), [ccom.top, nameSpacei]);

  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const { statuses } = useCmEditorComTabRpOptionsStatuses({ ccom, rules });
  const srcSync = useMemo(() => ({ tail: editSrc, setTail: setSrc }), [editSrc, setSrc]);
  const [option, setOption] = useCmEditorComTabRpOptionSelection(statuses, srcSync);
  const { state } = useCmEditorComTabRpPreviewState();

  const targetHighlightMap = useState(() => new Map<Element, TimeOut>())[0];

  const nlSmallWords = useNlSmallWords();
  const nlSmallWordsSet = useMemo(() => new Set(nlSmallWords ?? []), [nlSmallWords]);
  const canonicalLines = useMemo(() => takeCmComNamespaceLines(com, editSrc, TextCase.AsIs), [com, editSrc]);
  const slides = useMemo(
    () => takeCmComNamespaceSlides(com, nameSpacei, editSrc, { lines: canonicalLines }),
    [com, editSrc, nameSpacei, canonicalLines],
  );
  const lineSets = useMemo(
    () =>
      takeCmComNewlinerLineSets(com, [nameSpacei, 0], canonicalLines.expandLines, canonicalLines.originalExpandLines),
    [com, nameSpacei, canonicalLines],
  );

  const { warns, groups, origLineByTotalLinei, diffWordsByTotalLinei } = useMemo(() => {
    const warns: PRecord<CmBroadcastMonolineSlideOrdStrId, [className: string, text: string]> = {};
    const { expandLines, originalExpandLines } = canonicalLines;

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

    slides.forEach(({ linei, lines, ord, repeati, samei }) => {
      const ordLineId = makeCmBroadcastMonolineSlideOrdLineStrId(ord.wid, linei, repeati, samei);

      if (lines.length > manyLinesLen) {
        warns[ordLineId] = ['text-x3 bg-xKO', translateEditorBase(EditorLocaleKey.ManyLines)];
      } else if (lines.length > maxLinesLen) {
        warns[ordLineId] = ['text-x1 bg-x3 opacity-50', translateEditorBase(EditorLocaleKey.MaximumLinesCount)];
      } else if (lines.length < fewLinesLen) {
        warns[ordLineId] = ['text-x3 bg-orange-500 opacity-60', translateEditorBase(EditorLocaleKey.FewLines)];
      }
    });

    return {
      warns,
      groups: groupCmExpandLines(expandLines),
      origLineByTotalLinei: new Map(originalExpandLines.map(({ totalLinei, line }) => [totalLinei, line])),
      diffWordsByTotalLinei:
        state === CmEditorComTabRpPreviewState.Original
          ? null
          : makeCmEditorComTabBroadcastDiffLineWordSegmentsByTotalLinei(expandLines, originalExpandLines),
    };
  }, [canonicalLines, nameSpacei, slides, state]);

  const lineTrackCopies = useMemo(
    () => makeCmEditorComTabBroadcastLineTrackCopies(com, nameSpacei, ccom.audio ?? []),
    [com, nameSpacei, ccom.audio],
  );

  const slideChangesMarks = useMemo(
    () => takeCmComSlideChangesMarks(slideChanges, nameSpacei),
    [slideChanges, nameSpacei],
  );

  const lineSlideChanges = useMemo(
    () =>
      isCanReadSlideChanges
        ? takeCmEditorComTabBroadcastLineChangePlacements(groups.flat(), slideChangesMarks)
        : null,
    [groups, isCanReadSlideChanges, slideChangesMarks],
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
                isOpen && (
                  <CmEditorComTabBroadcastSlidesPreview
                    ccom={ccom}
                    slides={slides}
                    nameSpacei={nameSpacei}
                    isCanRead={isCanReadSlideChanges}
                    marks={slideChangesMarks}
                  />
                )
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
            {group?.map((expandLine, groupi) => {
              const { line: rawLine, ord, linei, repeati, totalLinei } = expandLine;
              let samei = CmComNewlinerSameiZero;
              let prevLineId = '';
              let lastChunkStrId: CmBroadcastMonolineSlideOrdStrId | nil = null;

              const props = { 'solid-ord-selector': ord.wid };
              let line = squareBracketsReplacers[CmComTextSquareBracketsMode.Remove](rawLine);
              if (state === CmEditorComTabRpPreviewState.Original)
                line = squareBracketsReplacers[CmComTextSquareBracketsMode.Remove](
                  origLineByTotalLinei.get(totalLinei) ?? line,
                );
              const diffWords = diffWordsByTotalLinei?.get(totalLinei);

              const invisibleOrdClassName = ord.isVisible ? '' : '*:line-through *:decoration-xKO *:decoration-2';

              const renderLineSlideChanges = (strIds: CmBroadcastMonolineSlideOrdStrId[] | nil) => (
                <CmEditorComTabBroadcastLineSlideChangeButtons
                  ccom={ccom}
                  slides={slides}
                  nameSpacei={nameSpacei}
                  strIds={strIds}
                  marks={slideChangesMarks}
                />
              );

              const matchedStrIds = lineSlideChanges?.aboveByItem.get(expandLine);

              const renderChunkSlideChange = (strId: CmBroadcastMonolineSlideOrdStrId | nil) =>
                strId && matchedStrIds?.includes(strId) ? (
                  <CmEditorComTabBroadcastLineSlideChangeMark
                    ccom={ccom}
                    slides={slides}
                    nameSpacei={nameSpacei}
                    strId={strId}
                    marks={slideChangesMarks}
                  />
                ) : null;

              if (ord.isChBlock() || !line.trim())
                return (
                  <React.Fragment key={groupi}>
                    {renderLineSlideChanges(lineSlideChanges?.aboveByItem.get(expandLine))}
                    <div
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
                    {renderLineSlideChanges(lineSlideChanges?.lineStartByItem.get(expandLine))}
                    {renderLineSlideChanges(lineSlideChanges?.afterByItem.get(expandLine))}
                  </React.Fragment>
                );

              const resolvedSets = lineSets.get(expandLine);
              if (!resolvedSets) throw 'Newliner line sets are missing';

              const { currentSet, ownSet, firstSet, holdSet, upperLine } = resolvedSets;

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

                  if (wordi !== CmComNewlinerWordiNotNewLine) lastChunkStrId = ordLineId;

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

              const nlSmallWordIndexes = takeCmEditorComTabBroadcastNlSmallWordIndexes(
                words,
                currentSet,
                nlSmallWordsSet,
              );

              const lineEndChunks =
                lineTrackCopies[makeCmBroadcastMonolineSlideOrdLineStrId(ord.wid, linei, repeati, null)];
              let chunkCursor = 0;
              const renderNextChunkCopies = () => (
                <CmEditorComTabBroadcastLineTrackCopies
                  chunk={lineEndChunks?.[chunkCursor++]}
                  state={state}
                />
              );

              const zeroLineChunkId = makeCmBroadcastMonolineSlideOrdLineStrId(
                ord.wid,
                linei,
                repeati,
                CmComNewlinerSameiZero,
              );
              const lineStartBreakNode = renderBreakButton(CmComNewlinerWordiNotNewLine, !groupi);
              if (!prevLineId) prevLineId = zeroLineChunkId;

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
                    {lineStartBreakNode}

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
                              nlSmallWordIndexes.has(initWordi) && 'bg-xKO!',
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
                            <span {...makeCmComTextInnerHtmlProp(word)} />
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
                              {currentSet.has(neWordi) && renderChunkSlideChange(lastChunkStrId)}
                              {renderBreakButton(wordi)}
                            </>
                          )}
                          <Button
                            size="sx"
                            icon={isHasAbsWordi ? 'SquareArrowMoveLeftUp' : 'SquareArrowMoveDownLeft'}
                            className={twMerge(
                              'has-[>svg]:px-0! px-0!',
                              isHasAbsWordi
                                ? `${isSameDigitsWithHolder ? 'bg-xKO! text-x6!' : 'bg-x7! text-x1!'}${isHasSelfChanges ? '' : ' opacity-50!'}`
                                : '',
                              nlSmallWordIndexes.has(initWordi) && 'bg-xKO!',
                            )}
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
                            <span {...makeCmComTextInnerHtmlProp(word)} />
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
                    {renderChunkSlideChange(lastChunkStrId)}
                    {renderLineSlideChanges(lineSlideChanges?.lineStartByItem.get(expandLine))}
                  </div>
                  {renderNextChunkCopies()}
                  {renderLineSlideChanges(lineSlideChanges?.afterByItem.get(expandLine))}
                </React.Fragment>
              );
            })}
            {overLinesNode}
          </div>
        );
      })}
      <CmEditorComTabBroadcastLineSlideChangeButtons
        ccom={ccom}
        slides={slides}
        nameSpacei={nameSpacei}
        strIds={lineSlideChanges?.atEnd}
        marks={slideChangesMarks}
      />
    </React.Fragment>
  );
};
