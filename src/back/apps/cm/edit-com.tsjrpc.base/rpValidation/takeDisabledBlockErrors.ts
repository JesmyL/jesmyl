import { CmAudioTail, CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope, Langi } from 'shared/api';
import { CmComRpPreviewBlockError } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import {
  applyCmComTextReplacementRules,
  applyRpRulesToLines,
  CmComTextReplacementParsedRule,
  makeCmComTextReplacementContextRules,
} from 'shared/utils/cm/com/textReplacement';
import { takeCmComRpBlockErrors } from './takeBlockErrors';
const takeKey = (error: string) => error.split('\n')[0];
export const takeCmComRpDisabledErrors = (
  text: string,
  ordw: CmComOrderWid,
  rules: CmComTextReplacementRule[],
  scope: CmComTextReplacementScope,
  tail: CmAudioTail | nil,
  langi?: Langi,
  skipErrors: CmComRpPreviewBlockError[] = [],
): CmComRpPreviewBlockError[] => {
  const skipKeys = new Set([...takeCmComRpBlockErrors(text, langi), ...skipErrors.map(it => it.error)].map(takeKey));
  const attributed: CmComRpPreviewBlockError[] = [];
  const apply = (value: string, contextRules: CmComTextReplacementParsedRule[]) =>
    scope === CmComTextReplacementScope.TrackSlides
      ? applyCmComTextReplacementRules(value, ordw, contextRules)
      : applyRpRulesToLines(value, ordw, contextRules);
  let current = text;
  rules.forEach((rule, rulei) => {
    const enabled = makeCmComTextReplacementContextRules([rule], scope, tail);
    if (enabled.length) {
      current = apply(current, enabled);
      return;
    }
    const parsed = makeCmComTextReplacementContextRules([rule], scope, tail, true);
    if (!parsed.length) return;
    const next = apply(current, parsed);
    if (next === current) return;
    const currentKeys = new Set(takeCmComRpBlockErrors(current, langi).map(takeKey));
    takeCmComRpBlockErrors(next, langi).forEach(error => {
      const key = takeKey(error);
      if (currentKeys.has(key) || skipKeys.has(key)) return;
      skipKeys.add(key);
      attributed.push({ error, rulei });
    });
  });
  return attributed;
};
