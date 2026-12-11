import { CmAudioTail, CmComOrderWid, CmComTextReplacementRule } from 'shared/api';
import {
  parseCmComTextReplacementOptions,
  serializeCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';
export const cmEditorComTabRpEmptyRules: CmComTextReplacementRule[] = [];
export const cmEditorComTabRpDefaultRule: CmComTextReplacementRule = ['/^$/g', '', ''];
export const makeCmEditorComTabRpRuleWithOptions = (
  rule: CmComTextReplacementRule,
  patch: Partial<ReturnType<typeof parseCmComTextReplacementOptions>>,
): CmComTextReplacementRule => {
  const options = { ...parseCmComTextReplacementOptions(rule[2]), ...patch };

  return [rule[0], rule[1], serializeCmComTextReplacementOptions(options)];
};

export const makeCmEditorComTabRpReplacedRule = (
  rules: CmComTextReplacementRule[],
  rulei: number,
  rule: CmComTextReplacementRule,
) => rules.map((it, i) => (i === rulei ? rule : it));

export const makeCmEditorComTabRpRemovedRule = (rules: CmComTextReplacementRule[], rulei: number) =>
  rules.filter((_, i) => i !== rulei);

export const makeCmEditorComTabRpToggledTails = (tails: CmAudioTail[], tail: CmAudioTail) =>
  tails.includes(tail) ? tails.filter(it => it !== tail) : [...tails, tail];

export const makeCmEditorComTabRpToggledOrderWids = (orderWids: Set<CmComOrderWid>, wid: CmComOrderWid) => {
  const next = new Set(orderWids);

  if (next.has(wid)) next.delete(wid);
  else next.add(wid);

  return next;
};
