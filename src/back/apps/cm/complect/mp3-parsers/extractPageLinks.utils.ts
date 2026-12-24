import { HTMLElement } from 'node-html-parser';
import { applyPageLinkHostRewrite, PageLinkHostRewrite } from './pageLinkHostRewrite.utils';

const parseAbsoluteHttpUrl = (raw: string) => {
  try {
    const url = new URL(raw);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
};

const resolveLink = (raw: string, origin: string, rewrite?: PageLinkHostRewrite) => {
  const absolute = parseAbsoluteHttpUrl(raw);
  if (absolute) {
    applyPageLinkHostRewrite(absolute, rewrite);
    return absolute.toString();
  }

  const resolved = new URL(raw, origin);
  const link = new URL(`${resolved.pathname}${resolved.search}`, origin);
  applyPageLinkHostRewrite(link, rewrite);
  return link.toString();
};

export const extractPageLinks = (
  root: HTMLElement,
  origin: string,
  query: string,
  attr: string,
  hostRewrite?: PageLinkHostRewrite,
) => {
  const links = new Set<string>();

  root.querySelectorAll(query).forEach(el => {
    const raw = el.getAttribute(attr)?.trim();
    if (!raw) return;

    try {
      links.add(resolveLink(raw, origin, hostRewrite));
    } catch {
      return;
    }
  });

  return Array.from(links);
};
