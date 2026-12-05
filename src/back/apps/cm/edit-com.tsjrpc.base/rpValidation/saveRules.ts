import { CmComTextReplacementRule, IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import {
  parseCmComTextReplacementOptions,
  serializeCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';
import { canonicalizeCmComRpRule } from './canonicalizeRule';
import { checkCmComRpRuleDForcing } from './checkRuleDForcing';
import { takeCmComRpAttributedCulpritRuleis } from './takeAttributedCulpritRuleis';

const forceDisabled = (rule: CmComTextReplacementRule): CmComTextReplacementRule => {
  const options = parseCmComTextReplacementOptions(rule[2]);

  return [rule[0], rule[1], serializeCmComTextReplacementOptions({ ...options, disabled: true })];
};

export const takeCmComRpSaveRules = (comRow: IExportableCom, rp: CmComTextReplacementRule[]) => {
  const rules: CmComTextReplacementRule[] = [];

  rp.forEach(rule => {
    const canonical = canonicalizeCmComRpRule(rule);
    if (canonical) rules.push(canonical);
  });

  const com = new CmCom(comRow, null, null, Bool.False);
  const culpritRuleis = takeCmComRpAttributedCulpritRuleis(com, rules, comRow.l);
  const knownTails = new Set(comRow.al ?? []);

  return rules.map((rule, rulei) =>
    checkCmComRpRuleDForcing(com, rules, rulei, knownTails, culpritRuleis.has(rulei)) ? forceDisabled(rule) : rule,
  );
};
