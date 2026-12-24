import { CmMp3PageParser } from './model';
import { extractPageLinks } from './extractPageLinks.utils';
import { parsePageHtml } from './parsePageHtml.utils';
import { takePageText } from './takePageText.utils';

export const parseAlliluyaPage: CmMp3PageParser = ({ html, origin }) => {
  const root = parsePageHtml(html);

  return {
    links: extractPageLinks(root, origin, 'div.filename a[href]', 'href'),
    text: takePageText(root),
  };
};
