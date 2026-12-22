import { makeRegExp } from 'regexpert';
import { CmComSlideChangeMark } from 'shared/api';
import {
  CmBroadcastMonolineSlide,
  CmBroadcastMonolineSlideOrdStrId,
  CmBroadcastSlideLine,
} from 'shared/model/cm/broadcast';
import { isCmBroadcastMonolineSlideHasStrId } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';
import {
  takeCmEditorComTabBroadcastSlideChangeStrIdBlockPrefix,
  takeCmEditorComTabBroadcastMarkPlacements,
} from './BroadcastSlideChangesPlacements.utils';

const takeStrIdParts = (strId: CmBroadcastMonolineSlideOrdStrId) => {
  const match = strId.match(makeRegExp('/^o(-?\\d+(?:\\.\\d+)?)(?:l(-?\\d+))?(?:r(\\d+))?(?:w(\\d+))?$/'));
  if (!match) return null;
  return {
    ordw: Number(match[1]),
    linei: Number(match[2] ?? 0),
    repeati: Number(match[3] ?? 0),
    isLineStartChunk: match[4] == null,
  };
};
const isLineMatch = (line: CmBroadcastSlideLine, strId: CmBroadcastMonolineSlideOrdStrId) => {
  const parts = takeStrIdParts(strId);
  return !!parts && parts.ordw === line.ord.wid && parts.linei === line.linei && parts.repeati === line.repeati;
};
export const takeCmEditorComTabBroadcastSlideChangePlacements = (
  slides: CmBroadcastMonolineSlide[],
  marks: PRecord<string, CmComSlideChangeMark>,
) =>
  takeCmEditorComTabBroadcastMarkPlacements(slides, marks, isCmBroadcastMonolineSlideHasStrId, slide =>
    takeCmEditorComTabBroadcastSlideChangeStrIdBlockPrefix(slide.id),
  );
export const takeCmEditorComTabBroadcastLineChangePlacements = (
  lines: CmBroadcastSlideLine[],
  marks: PRecord<string, CmComSlideChangeMark>,
) => {
  const lineStartByItem = new Map<CmBroadcastSlideLine, CmBroadcastMonolineSlideOrdStrId[]>();
  const placements = takeCmEditorComTabBroadcastMarkPlacements(
    lines,
    marks,
    isLineMatch,
    line => `o${line.ord.wid}`,
    (_line, strId) => (takeStrIdParts(strId)?.isLineStartChunk ? lineStartByItem : undefined),
  );

  return { ...placements, lineStartByItem };
};
