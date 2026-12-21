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
  const match = strId.match(makeRegExp('/^w(-?\\d+)l(-?\\d+)(?:r(\\d+))?(?:s(\\d+))?$/'));
  if (!match) return null;
  return { ordw: Number(match[1]), linei: Number(match[2]), repeati: Number(match[3] ?? 0) };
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
) =>
  takeCmEditorComTabBroadcastMarkPlacements(
    lines,
    marks,
    (line, strId) => {
      const parts = takeStrIdParts(strId);
      return !!parts && parts.ordw === line.ord.wid && parts.linei === line.linei && parts.repeati === line.repeati;
    },
    line => `w${line.ord.wid}`,
  );
