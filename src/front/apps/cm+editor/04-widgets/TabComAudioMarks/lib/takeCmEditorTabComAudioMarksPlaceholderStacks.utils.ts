import { CmEditorComAudioMarkPlaceholderStacksDict } from '$cm+editor/features/com-audio';
import { CmComAudioMarkPlaceholderTrack, CmComOrderWidNever } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { takeCmAudioMarkSelectorByPlaceholderKey } from 'shared/utils/cm/com/takeCmAudioMarkPlaceholderKey.utils';
import { takeCmBroadcastMonolineSlideByStrId } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';
import { takeCmEditorTabComAudioMarksPlaceholderAnchorIndex } from './takeCmEditorTabComAudioMarksPlaceholderAnchorIndex.utils';
import { takeCmEditorTabComAudioMarksPlaceholderSelectors } from './takeCmEditorTabComAudioMarkPlaceholdersSelectors.utils';

type Controls = { idDict: object; afterIdDict: object } | nil;

export const takeCmEditorTabComAudioMarksPlaceholderStacks = (
  slides: CmBroadcastMonolineSlide[],
  track: CmComAudioMarkPlaceholderTrack | nil,
  controls: Controls,
): CmEditorComAudioMarkPlaceholderStacksDict => {
  const stacks: CmEditorComAudioMarkPlaceholderStacksDict = {};
  const documentSlides = slides.filter(slide => slide.ord.wid !== CmComOrderWidNever);
  const bearsStacks = (slide: CmBroadcastMonolineSlide) =>
    !!stacks[slide.id]?.length ||
    [...slide.ids].some(
      id => Object.hasOwn(controls?.idDict ?? {}, id) || Object.hasOwn(controls?.afterIdDict ?? {}, id),
    );
  const lostStrids: CmBroadcastMonolineSlideOrdStrId[] = [];

  takeCmEditorTabComAudioMarksPlaceholderSelectors(track).forEach(strId => {
    const slide = takeCmBroadcastMonolineSlideByStrId(documentSlides, strId);

    if (slide) (stacks[slide.id] ??= []).push({ strId, isLost: false });
    else lostStrids.push(strId);
  });

  lostStrids.forEach(strId => {
    const anchorIndex = takeCmEditorTabComAudioMarksPlaceholderAnchorIndex(
      documentSlides,
      takeCmAudioMarkSelectorByPlaceholderKey(strId.slice(1)),
      bearsStacks,
    );
    if (anchorIndex < 0) return;

    (stacks[documentSlides[anchorIndex].id] ??= []).push({ strId, isLost: true });
  });

  return stacks;
};
