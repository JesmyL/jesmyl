import { CmAudioTail, CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope, Langi } from 'shared/api';
import { CmComRpPreviewBlockError } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import {
  applyCmComTextReplacementRules,
  applyRpRulesToLines,
  makeCmComTextReplacementContextRules,
} from 'shared/utils/cm/com/textReplacement';
import { takeCmComRpBlockErrors } from './takeBlockErrors';

const takeCmComRpErrorKey = (error: string) => error.split('\n')[0];

export const takeCmComRpAttributedErrors = (
  text: string,
  ordw: CmComOrderWid,
  rules: CmComTextReplacementRule[],
  scope: CmComTextReplacementScope,
  tail: CmAudioTail | nil,
  langi?: Langi,
): { text: string; errors: CmComRpPreviewBlockError[] } => {
  const sourceKeys = new Set(takeCmComRpBlockErrors(text, langi).map(takeCmComRpErrorKey));
  const errorKeyRuleis = new Map<string, number>();
  let current = text;
  let currentErrors = takeCmComRpBlockErrors(current, langi);
  let currentKeys = currentErrors.map(takeCmComRpErrorKey);
  rules.forEach((rule, rulei) => {
    const parsed = makeCmComTextReplacementContextRules([rule], scope, tail);
    if (!parsed.length) return;

    const next =
      scope === CmComTextReplacementScope.TrackSlides
        ? applyCmComTextReplacementRules(current, ordw, parsed)
        : applyRpRulesToLines(current, ordw, parsed);
    if (next === current) return;

    const errors = takeCmComRpBlockErrors(next, langi);
    const keys = errors.map(takeCmComRpErrorKey);
    keys.forEach(key => {
      if (!currentKeys.includes(key) && !sourceKeys.has(key) && !errorKeyRuleis.has(key))
        errorKeyRuleis.set(key, rulei);
    });
    current = next;
    currentErrors = errors;
    currentKeys = keys;
  });
  return {
    text: current,
    errors: currentErrors.map(error => ({ error, rulei: errorKeyRuleis.get(takeCmComRpErrorKey(error)) })),
  };
};
