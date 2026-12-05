import { CmAudioTail, IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import {
  hasCmComTextReplacementRuleEmptyOrders,
  hasCmComTextReplacementRuleStaleTails,
  hasCmComTextReplacementRuleTrackOnlyEmptyTails,
  hasCmComTextReplacementRuleUnknownTails,
} from 'shared/utils/cm/com/textReplacement';
import { takeCmComRpComErrors } from '../edit-com.tsjrpc.base/rpValidation';
import { hasCmComRpRuleNoChanges } from './hasRuleNoChanges';
import { takeSmartSearchRpOptions } from './takeRuleOptions';

export const hasTextReplacementErrors = (comRow: IExportableCom, knownTails: Set<CmAudioTail>): boolean => {
  const rules = comRow.rp?.filter(rule => !!takeSmartSearchRpOptions(rule));
  if (!rules?.length) return false;

  const hasOptionError = rules.some(rule => {
    const options = takeSmartSearchRpOptions(rule);
    if (!options) return false;

    return (
      hasCmComTextReplacementRuleEmptyOrders(options) ||
      hasCmComTextReplacementRuleTrackOnlyEmptyTails(options) ||
      hasCmComTextReplacementRuleStaleTails(options) ||
      hasCmComTextReplacementRuleUnknownTails(options, knownTails)
    );
  });
  if (hasOptionError) return true;

  const com = new CmCom(comRow, null, null, Bool.False);
  if (takeCmComRpComErrors(com, rules, comRow.l).length) return true;

  return rules.some((_, rulei) => hasCmComRpRuleNoChanges(com, rules, rulei));
};
