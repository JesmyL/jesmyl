import { contextCreator } from '#shared/lib/contextCreator';
import { useCmComMarkTextValuesMaker } from '$cm/ext';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { CmAudioMarkControlButtonsContextAfterIdDict, CmAudioMarkControlButtonsContextIdDict } from '../model/common';

export const [CmAudioMarkControlButtonsContextInner, useCmAudioMarkControlButtonsContext] = contextCreator<{
  controls: {
    idDict: CmAudioMarkControlButtonsContextIdDict;
    afterIdDict: CmAudioMarkControlButtonsContextAfterIdDict;
  };
  slides: ReturnType<typeof useCmComMarkTextValuesMaker> & {
    phantomIds?: Set<CmBroadcastMonolineSlideOrdStrId>;
  };
} | null>(null);
