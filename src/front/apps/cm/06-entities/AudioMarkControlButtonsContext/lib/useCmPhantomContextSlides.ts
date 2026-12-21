import { useCmComMarkTextValuesMaker } from '$cm/ext';
import { useMemo } from 'react';
import { CmAudioTail, CmComAudioMarkEditPackValue, CmComAudioMarkPack, CmComAudioMarkPackTimeKey } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { mergeCmPhantomMonolineSlides } from 'shared/utils/cm/com/mergeCmPhantomMonolineSlides.utils';
import { takeCmPhantomMonolineSlides } from 'shared/utils/cm/com/takeCmPhantomMonolineSlides.utils';
import { objectValues } from 'shared/utils/object.utils';

export const useCmAudioMarkControlButtonsContextPhantomSlides = (
  slides: ReturnType<typeof useCmComMarkTextValuesMaker>,
  comMarks: NonNullable<CmComAudioMarkPack[CmAudioTail]>,
  pendingMarks: PRecord<CmComAudioMarkPackTimeKey, CmComAudioMarkEditPackValue> | nil,
  isUsePhantomSlides: boolean | und,
  outerBoundSlideIds?: Set<CmBroadcastMonolineSlideOrdStrId>,
): ReturnType<typeof useCmComMarkTextValuesMaker> & {
  phantomIds?: Set<CmBroadcastMonolineSlideOrdStrId>;
} => {
  const phantomData = useMemo(
    () =>
      isUsePhantomSlides
        ? takeCmPhantomMonolineSlides(
            slides.slides ?? [],
            [...objectValues(comMarks), ...objectValues(pendingMarks ?? {})].filter(checkIsNotNil),
            outerBoundSlideIds,
          )
        : null,
    [comMarks, isUsePhantomSlides, outerBoundSlideIds, pendingMarks, slides.slides],
  );

  return useMemo(
    () =>
      phantomData
        ? {
            ...slides,
            slides: mergeCmPhantomMonolineSlides(slides.slides ?? [], phantomData.phantomSlides),
            phantomIds: phantomData.phantomIds,
          }
        : slides,
    [phantomData, slides],
  );
};
