import { CmMp3PageParser } from './model';
import { extractPageLinks } from './extractPageLinks.utils';
import { parsePageHtml } from './parsePageHtml.utils';
import { takePageText } from './takePageText.utils';

export const parseKgMusicPage: CmMp3PageParser = ({ html, origin }) => {
  const root = parsePageHtml(html);

  return {
    links: extractPageLinks(root, origin, '[data-audio-file].jp-playlist-item', 'data-audio-file'),
    text: takePageText(root, 'pre#soungchord'),
  };
};
