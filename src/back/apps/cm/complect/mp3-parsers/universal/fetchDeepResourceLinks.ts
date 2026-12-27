import { fetchMp3PageHtml } from '../fetchMp3PageHtml';
import { scanTextTrackLinks } from './scanTextTrackLinks.utils';

export const fetchDeepResourceLinks = async (urls: string[], origin: string): Promise<string[]> => {
  const linkLists = await Promise.all(
    urls.map(async url => {
      try {
        return scanTextTrackLinks(await fetchMp3PageHtml(url), origin);
      } catch {
        return [];
      }
    }),
  );

  return linkLists.flat();
};
