import { HttpLink, HttpNumLeadLink, HttpNumLeadLinkKey } from 'shared/api';
import { checkIsStartsWith } from 'shared/utils/checkIs';
import { objectEntries } from 'shared/utils/object.utils';
import { numLeadToHttpLinkData, takeCmHttpLinkConfigUrl } from './com-http-links.data';

const timeSeparator = '~~';
let httpToNumLeadLinks: Record<HttpLink, HttpNumLeadLinkKey> | null = null;

const takeHttpToNumLeadLinks = () => {
  if (httpToNumLeadLinks) return httpToNumLeadLinks;

  const map: Record<HttpLink, HttpNumLeadLinkKey> = {};
  objectEntries(numLeadToHttpLinkData)
    .sort((a, b) => takeCmHttpLinkConfigUrl(b[1]).length - takeCmHttpLinkConfigUrl(a[1]).length)
    .forEach(([key, value]) => (map[takeCmHttpLinkConfigUrl(value)] = key));

  return (httpToNumLeadLinks = map);
};

export const makeCmComNumLeadLinkFromHttp = (httpLink: string): HttpNumLeadLink => {
  const map = takeHttpToNumLeadLinks();
  let httpLinkPrefix: HttpLink;

  for (httpLinkPrefix in map) {
    if (checkIsStartsWith(httpLink, httpLinkPrefix)) {
      const numLead = map[httpLinkPrefix];
      let linkPostfix = httpLink.slice(httpLinkPrefix.length);

      if (numLead === '1~') {
        const [firstRoute, routePostfix] = linkPostfix.split('/', 2);

        if (checkIsStartsWith(routePostfix, firstRoute)) {
          linkPostfix = `${firstRoute}${timeSeparator}${linkPostfix.slice(firstRoute.length * 2 + 1)}`;
        }
      }

      return `${numLead}${linkPostfix}`;
    }
  }

  return httpLink as never;
};
