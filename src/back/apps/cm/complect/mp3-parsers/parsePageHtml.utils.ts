import { parse } from 'node-html-parser';

export const parsePageHtml = (html: string) =>
  parse(html, { blockTextElements: { script: true, noscript: true, style: true } });
