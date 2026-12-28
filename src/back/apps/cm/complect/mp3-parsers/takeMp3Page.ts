import { backLocaleError } from 'back/locales/back';
import { CmMp3PageResource } from 'shared/model/cm/mp3.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { isAudioFilePath } from 'shared/utils/cm/isAudioFilePath.utils';
import { objectEntries } from 'shared/utils/object.utils';
import { numLeadToHttpLinkData, numLeadToHttpPages, takeCmHttpLinkConfigOrigin } from '../com-http-links';
import { fetchMp3PageHtml } from './fetchMp3PageHtml';
import { takeUniversalMp3Page } from './universal';

const takeMp3PageConfigEntry = (origin: string) =>
  objectEntries(numLeadToHttpLinkData).find(([, config]) => takeCmHttpLinkConfigOrigin(config) === origin);

const takeMp3PageEntry = (origin: string) => {
  const entry = takeMp3PageConfigEntry(origin);
  return entry && numLeadToHttpPages[entry[0]] ? entry : null;
};

export const takeMp3Page = async (src: string, deep = false): Promise<CmMp3PageResource> => {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    throw backLocaleError(BackLocaleKey.CmMp3ResourceUnknown);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw backLocaleError(BackLocaleKey.CmMp3ResourceUnknown);
  if (isAudioFilePath(url.pathname)) throw backLocaleError(BackLocaleKey.CmMp3ResourceUnknown);

  if (!takeMp3PageConfigEntry(url.origin)) return takeUniversalMp3Page(url.toString(), url.origin, deep);

  const initialEntry = takeMp3PageEntry(url.origin);
  if (!initialEntry) throw backLocaleError(BackLocaleKey.CmMp3ResourceUnknown);

  const fetchUrl = new URL(url.toString());
  if (fetchUrl.origin === takeCmHttpLinkConfigOrigin(numLeadToHttpLinkData['15~'])) {
    fetchUrl.hostname = numLeadToHttpLinkData['14~'].host;
  }

  const entry = takeMp3PageEntry(fetchUrl.origin);
  if (!entry) throw backLocaleError(BackLocaleKey.CmMp3ResourceUnknown);

  const [key, config] = entry;
  const page = numLeadToHttpPages[key];
  if (!page) throw backLocaleError(BackLocaleKey.CmMp3ResourceUnknown);

  const html = await fetchMp3PageHtml(fetchUrl.toString());
  return page({ src: fetchUrl.toString(), html, origin: takeCmHttpLinkConfigOrigin(config) });
};
