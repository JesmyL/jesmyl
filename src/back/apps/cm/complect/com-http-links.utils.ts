import { backLocaleError } from 'back/locales/back';
import { HttpLink, HttpNumLeadLink } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { checkIsStartsWith } from 'shared/utils/checkIs';
import { takeCmHttpLinkConfigUrl, takeCmHttpLinkDataEntry } from './com-http-links.data';

const timeSeparator = '~~';

export const makeCmComHttpLinkFromNumLead = (numLeadLink: HttpLink | HttpNumLeadLink): HttpLink => {
  if (checkIsStartsWith(numLeadLink, 'http')) return numLeadLink;

  const prefix = `${parseFloat(numLeadLink)}~` as const;
  const entry = takeCmHttpLinkDataEntry(prefix);
  if (!entry) throw backLocaleError(BackLocaleKey.AudioLinkPrefixUnknown, { p: prefix });

  let postfix = numLeadLink.slice(prefix.length);

  if (prefix === '1~') {
    const [firstRoute, routePostfix] = postfix.split(timeSeparator);

    if (routePostfix != null) {
      postfix = `${firstRoute}/${firstRoute}${routePostfix}`;
    }
  }

  return `${takeCmHttpLinkConfigUrl(entry)}${postfix}`;
};
