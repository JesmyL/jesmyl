export type PageLinkHostRewrite = {
  fromHost: string;
  toHost: string;
  subdomains?: boolean;
};

export const applyPageLinkHostRewrite = (url: URL, rewrite?: PageLinkHostRewrite) => {
  if (!rewrite) return;
  const { fromHost, toHost, subdomains } = rewrite;
  if (url.hostname === fromHost || (subdomains && url.hostname.endsWith(`.${fromHost}`))) url.hostname = toHost;
};
