import { numLeadToHttpLinkData } from '../com-http-links.data';
import { CmMp3PageParser } from './model';
import { extractPageLinks } from './extractPageLinks.utils';
import { parsePageHtml } from './parsePageHtml.utils';
import { takePageText } from './takePageText.utils';

const mp3xaHostRewrite = {
  fromHost: numLeadToHttpLinkData['12~'].host,
  toHost: numLeadToHttpLinkData['13~'].host,
  subdomains: true,
};

export const parseMp3xaPage: CmMp3PageParser = ({ html, origin }) => {
  const root = parsePageHtml(html);

  return {
    links: extractPageLinks(root, origin, 'a[data-url]', 'data-url', mp3xaHostRewrite),
    text: takePageText(root),
  };
};
