import { retNull } from 'shared/utils';
import { CmAudioSrc } from 'shared/api';
import { takeCmComAudioPlayerCachedBlob, takeCmComAudioPlayerTrackUrl } from './audioCache';

/** Для seek нужен ресурс, который браузер может запросить Range-запросом; прокси `/track/` этого не умеет, поэтому берётся полный blob. */
export const takeCmComAudioPlayerSeekableBlob = async (src: CmAudioSrc) => {
  const cachedBlob = await takeCmComAudioPlayerCachedBlob(src).catch(retNull);
  if (cachedBlob?.size) return cachedBlob;

  const response = await fetch(takeCmComAudioPlayerTrackUrl(src));
  if (!response.ok) throw `Audio seek fetch failed: ${response.status} ${src}`;

  return response.blob();
};
