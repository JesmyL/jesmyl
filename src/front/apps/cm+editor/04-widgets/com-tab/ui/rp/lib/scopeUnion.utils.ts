import { CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { parseCmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { cmEditorComTabRpEmptyRules } from './rules';

const takeRuleScope = (rule: CmComTextReplacementRule) => {
  try {
    const options = parseCmComTextReplacementOptions(rule[2]);

    return options.disabled ? 0 : options.scope;
  } catch {
    return 0;
  }
};

export const takeCmEditorComTabRpScopeUnion = (rules: CmComTextReplacementRule[] | nil) =>
  (rules ?? cmEditorComTabRpEmptyRules).reduce((union, rule) => union | takeRuleScope(rule), 0);

export const takeCmEditorComTabRpModeState = (scopeUnion: number, isTrack: boolean) => {
  const hasSimple = !!(scopeUnion & CmComTextReplacementScope.SimpleText);
  const hasTrack = !!(scopeUnion & CmComTextReplacementScope.TrackSlides);
  const showModeSelector = hasSimple && hasTrack;

  return { showModeSelector, effectiveIsTrack: showModeSelector ? isTrack : hasTrack };
};
