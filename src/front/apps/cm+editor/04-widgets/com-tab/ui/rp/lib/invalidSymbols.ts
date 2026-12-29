import { takeCmEditorRpValidationConfig } from '$cm+editor/shared/api/rpValidationConfig';
import { CmComRpValidationConfig } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmComTextReplacementRule } from 'shared/api';
import {
  CmComTextReplacementOptions,
  takeCmComTextReplacementInvalidSymbols,
  takeCmComTextReplacementNamedGroups,
} from 'shared/utils/cm/com/textReplacement';

export const takeCmEditorComTabRpRuleInvalidSymbols = (
  rule: CmComTextReplacementRule,
  options: CmComTextReplacementOptions,
  replaceTo = rule[1],
  config: CmComRpValidationConfig | null = takeCmEditorRpValidationConfig(),
) => {
  const invalidSymbols = config
    ? takeCmComTextReplacementInvalidSymbols(
        replaceTo,
        rule[0],
        config,
        takeCmComTextReplacementNamedGroups(options.namedGroups),
      )
    : null;

  return {
    invalidSymbols,
    isError: !options.allowSymbols && invalidSymbols !== null,
    isVisible: invalidSymbols !== null || options.allowSymbols,
    isUnnecessary: options.allowSymbols && invalidSymbols === null,
  };
};
