import { translateEditorBase } from '#basis/locale';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { makeCmEditorComTabRpRuleWithOptions } from '../../lib/rules';

export const CmEditorComTabRpSimpleTextCheckbox = ({
  rule,
  options,
  onChange,
}: {
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  onChange: (rule: CmComTextReplacementRule) => void;
}) => (
  <IconCheckbox
    checked={options.hasSimple}
    postfix={translateEditorBase(EditorLocaleKey.CmRpScopeSimpleText)}
    onChange={() => onChange(makeCmEditorComTabRpRuleWithOptions(rule, { hasSimple: !options.hasSimple }))}
  />
);
