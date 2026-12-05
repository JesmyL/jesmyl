import { CmComTextReplacementApplyContext } from './applyContext.model';

// надо усмотреть кеширование тех текстов, которые были заменены ранее, чтобы два раза по одному тексту не проходить одним и тем же правилом replace
const maxCacheSize = 2000;
const replacedTextCache = new Map<string, string>();

export const makeCmComTextReplacementCacheKey = (text: string, context: CmComTextReplacementApplyContext) =>
  JSON.stringify([context.comw, context.m, context.scope, context.tail, context.ordw, text]);

export const readCmComTextReplacementCache = (key: string) => replacedTextCache.get(key);

export const writeCmComTextReplacementCache = (key: string, text: string) => {
  if (replacedTextCache.size >= maxCacheSize) replacedTextCache.clear();

  replacedTextCache.set(key, text);
};
