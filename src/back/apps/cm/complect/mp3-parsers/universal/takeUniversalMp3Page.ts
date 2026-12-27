import { CmMp3PageResource } from 'shared/model/cm/mp3.model';
import { fetchMp3PageHtml } from '../fetchMp3PageHtml';
import { fetchDeepResourceLinks } from './fetchDeepResourceLinks';
import { scanDeepResourceUrls } from './scanDeepResourceUrls.utils';
import { scanTextTrackLinks } from './scanTextTrackLinks.utils';

export const takeUniversalMp3Page = async (src: string, origin: string, deep: boolean): Promise<CmMp3PageResource> => {
  // Страница и её ресурсы обрабатываются только как текст, код страницы никогда не выполняется.
  const html = await fetchMp3PageHtml(src);
  const links = new Set(scanTextTrackLinks(html, origin));

  if (deep) {
    const resourceUrls = scanDeepResourceUrls(html, origin);
    const deepLinks = await fetchDeepResourceLinks(resourceUrls, origin);
    deepLinks.forEach(link => links.add(link));
  }

  return { links: Array.from(links), text: '' };
};
