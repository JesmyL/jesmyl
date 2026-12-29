import { CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { CmComTextReplacementApplyContext } from './applyContext.model';
import { applyCmComTextReplacementRules } from './applyRules';
import {
  makeCmComTextReplacementCacheKey,
  readCmComTextReplacementCache,
  writeCmComTextReplacementCache,
} from './cache';
import { makeCmComTextReplacementContextRules } from './makeContextRules';

let computedCount = 0;

export const getCmComTextReplacementComputedCount = () => computedCount;

export const applyCmComTextReplacements = (
  text: string,
  rules: CmComTextReplacementRule[] | nil,
  context: CmComTextReplacementApplyContext,
): string => {
  if (text == null || !rules?.length) return text;

  const key = makeCmComTextReplacementCacheKey(text, rules, context);
  const cached = readCmComTextReplacementCache(key);

  if (cached !== undefined) return cached;

  computedCount++;

  const replaced = applyCmComTextReplacementRules(
    text,
    context.ordw,
    [
      ...makeCmComTextReplacementContextRules(rules, context.scope, context.tail),
      ...(context.extraRules?.length
        ? makeCmComTextReplacementContextRules(context.extraRules, CmComTextReplacementScope.SimpleText, null)
        : []),
    ],
    context.offset ?? 0,
  );

  writeCmComTextReplacementCache(key, replaced);

  return replaced;
};
