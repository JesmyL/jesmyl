import { IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import {
  hasCmComTextReplacementRuleEmptyOrders,
  hasCmComTextReplacementRuleInvalidSymbols,
  hasCmComTextReplacementRuleNoLines,
  hasCmComTextReplacementRuleUnknownTails,
} from 'shared/utils/cm/com/textReplacement';
import { takeCmComRpComErrors } from '../edit-com.tsjrpc.base/rpValidation';
import { cmComRpValidationPatterns } from '../edit-com.tsjrpc.base/rpValidation/validationConfig';
import { hasCmComRpRuleNoChanges } from './hasRuleNoChanges';
import { takeSmartSearchRpOptions } from './takeRuleOptions';

export const hasTextReplacementErrors = (comRow: IExportableCom): boolean => {
  const rules = comRow.rp?.filter(rule => !!takeSmartSearchRpOptions(rule));
  if (!rules?.length) return false;

  const knownTails = new Set(comRow.al ?? []);
  const hasOptionError = rules.some(rule => {
    const options = takeSmartSearchRpOptions(rule);
    if (!options) return false;

    return (
      hasCmComTextReplacementRuleEmptyOrders(options) ||
      hasCmComTextReplacementRuleNoLines(options) ||
      hasCmComTextReplacementRuleUnknownTails(options, knownTails) ||
      hasCmComTextReplacementRuleInvalidSymbols(rule, options, cmComRpValidationPatterns)
    );
  });
  if (hasOptionError) return true;

  const com = new CmCom(comRow, null, null, Bool.False);
  if (takeCmComRpComErrors(com, rules, comRow.l).length) return true;

  return rules.some((_, rulei) => hasCmComRpRuleNoChanges(com, rules, rulei));
};
