import { useCmComMarkTextValuesMaker } from '$cm/ext';
import { cmBroadcastCurrentNameSpaceiAtom } from '$cm/entities/broadcast';
import { useAtomValue } from 'atomaric';
import { useMemo } from 'react';
import {
  CmAudioTail,
  CmComAudioMarkEditPackValue,
  CmComAudioMarkPack,
  CmComAudioMarkPackTime,
  CmComAudioMarkPackValue,
} from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { mergeCmPhantomMonolineSlides } from 'shared/utils/cm/com/mergeCmPhantomMonolineSlides.utils';
import { takeCmPhantomMonolineSlides } from 'shared/utils/cm/com/takeCmPhantomMonolineSlides.utils';
import { objectValues } from 'shared/utils/object.utils';

export const useCmAudioMarkControlButtonsContextPhantomSlides = (
  slides: ReturnType<typeof useCmComMarkTextValuesMaker>,
  comMarks: NonNullable<CmComAudioMarkPack[CmAudioTail]>,
  pendingMarks: PRecord<CmComAudioMarkPackTime, CmComAudioMarkEditPackValue> | nil,
  isUsePhantomSlides: boolean | und,
  outerBoundSlideIds?: Set<CmBroadcastMonolineSlideOrdStrId>,
): ReturnType<typeof useCmComMarkTextValuesMaker> & {
  phantomIds?: Set<CmBroadcastMonolineSlideOrdStrId>;
} => {
  const currentNameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);
  const phantomData = useMemo(
    () =>
      isUsePhantomSlides
        ? takeCmPhantomMonolineSlides(
            slides.slides ?? [],
            [...objectValues(comMarks), ...objectValues(pendingMarks ?? {})]
              .filter(
                (value): value is CmComAudioMarkPackValue => checkIsNotNil(value) && value.ns === currentNameSpacei,
              )
              .map(value => value.sel),
            outerBoundSlideIds,
          )
        : null,
    [comMarks, currentNameSpacei, isUsePhantomSlides, outerBoundSlideIds, pendingMarks, slides.slides],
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
