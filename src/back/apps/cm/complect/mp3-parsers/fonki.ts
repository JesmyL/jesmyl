import { CmMp3PageParser } from './model';
import { extractPageLinks } from './extractPageLinks.utils';
import { parsePageHtml } from './parsePageHtml.utils';
import { takePageText } from './takePageText.utils';

export const parseFonkiPage: CmMp3PageParser = ({ html, origin }) => {
  const root = parsePageHtml(html);

  return {
    links: extractPageLinks(root, origin, '.entry-header .wp-audio-shortcode source', 'src'),
    text: takePageText(root, '#texts .blocks'),
  };
};
