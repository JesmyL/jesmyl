import { translateBase } from '#basis/locale';
import { cmComWidNumberDictAtom } from '$cm/entities/com';
import { cmIDB } from '$cm/shared/state';
import { CmComWid } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { toast } from 'sonner';
import {
  cmComAudioPlayerCachedSrcsAtom,
  cmComAudioPlayerCachedSrcsLoadedAtom,
  cmComAudioPlayerUncacheCom,
  takeCmComAudioPlayerCachedSrcs,
} from './audioCache';

/** Offers to drop a com's cached tracks after its like removal; dismissing keeps them cached. */
export const cmComAudioPlayerShowCachedTracksToast = async (comw: CmComWid) => {
  if (typeof caches === 'undefined') return;

  try {
    const com = await cmIDB.tb.coms.get(comw);
    const srcs = com?.al;
    if (!com || !srcs?.length) return;

    const cachedSet = cmComAudioPlayerCachedSrcsLoadedAtom.get()
      ? cmComAudioPlayerCachedSrcsAtom.get()
      : await takeCmComAudioPlayerCachedSrcs();
    const count = srcs.filter(src => cachedSet.has(src)).length;
    if (!count) return;

    const i = cmComWidNumberDictAtom.get()[comw]?.i;
    const name = com.n || translateBase(BaseLocaleKey.CmUnknown);
    const headLine = i == null ? name : `${i}. ${name}`;

    toast(headLine, {
      description: translateBase(BaseLocaleKey.CmComFavCachedTracksToast, { n: count }),
      action: { label: translateBase(BaseLocaleKey.Delete), onClick: () => void cmComAudioPlayerUncacheCom(comw) },
    });
  } catch (error) {
    console.error('[cm audio cache]', comw, error);
  }
};
