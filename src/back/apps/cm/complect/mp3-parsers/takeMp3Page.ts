import { backLocaleError } from 'back/locales/back';
import { CmMp3PageResource } from 'shared/model/cm/mp3.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { objectEntries } from 'shared/utils/object.utils';
import { numLeadToHttpLinkData, numLeadToHttpPages, takeCmHttpLinkConfigOrigin } from '../com-http-links';
import { fetchMp3PageHtml } from './fetchMp3PageHtml';

const takeMp3PageEntry = (origin: string) =>
  objectEntries(numLeadToHttpLinkData).find(
    ([key, config]) => takeCmHttpLinkConfigOrigin(config) === origin && numLeadToHttpPages[key],
  );

export const takeMp3Page = async (src: string): Promise<CmMp3PageResource> => {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    throw backLocaleError(BackLocaleKey.CmMp3ResourceUnknown);
  }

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
