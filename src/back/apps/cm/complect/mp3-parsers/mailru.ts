import { numLeadToHttpLinkData } from '../com-http-links.data';
import { CmMp3PageParser } from './model';
import { extractPageLinks } from './extractPageLinks.utils';
import { parsePageHtml } from './parsePageHtml.utils';
import { takePageText } from './takePageText.utils';

const mailruHostRewrite = {
  fromHost: numLeadToHttpLinkData['14~'].host,
  toHost: numLeadToHttpLinkData['10~'].host,
};

export const parseMailruPage: CmMp3PageParser = ({ html, origin }) => {
  const root = parsePageHtml(html);

  return {
    links: extractPageLinks(root, origin, '[data-audio-src]', 'data-audio-src', mailruHostRewrite),
    text: takePageText(root),
  };
};
