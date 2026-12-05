import { translateEditorBase } from '#basis/locale';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { parseCmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import {
  isCmEditorComTabRpTrackOnlyScope,
  makeCmEditorComTabRpRuleWithOptions,
  makeCmEditorComTabRpToggledScope,
} from '../../lib/rules';

export const CmEditorComTabRpScopeCheckboxes = ({
  rule,
  onChange,
}: {
  rule: CmComTextReplacementRule;
  onChange: (rule: CmComTextReplacementRule) => void;
}) => {
  const { scope, tails } = parseCmComTextReplacementOptions(rule[2]);
  const isTrackOnlyWithoutTails = isCmEditorComTabRpTrackOnlyScope(scope) && tails.length === 0;

  return (
    <div className="flex flex-col">
      <IconCheckbox
        checked={!!(scope & CmComTextReplacementScope.SimpleText)}
        postfix={translateEditorBase(EditorLocaleKey.CmRpScopeSimpleText)}
        onChange={() =>
          onChange(
            makeCmEditorComTabRpRuleWithOptions(rule, {
              scope: makeCmEditorComTabRpToggledScope(scope, CmComTextReplacementScope.SimpleText),
            }),
          )
        }
      />
      <IconCheckbox
        checked={!!(scope & CmComTextReplacementScope.TrackSlides)}
        className={isTrackOnlyWithoutTails ? 'text-xKO' : ''}
        postfix={translateEditorBase(EditorLocaleKey.CmRpScopeTrackSlides)}
        onChange={() =>
          onChange(
            makeCmEditorComTabRpRuleWithOptions(rule, {
              scope: makeCmEditorComTabRpToggledScope(scope, CmComTextReplacementScope.TrackSlides),
            }),
          )
        }
      />
    </div>
  );
};
