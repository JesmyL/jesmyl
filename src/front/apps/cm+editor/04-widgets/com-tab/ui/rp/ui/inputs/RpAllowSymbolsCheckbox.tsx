import { translateEditorBase } from '#basis/locale';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { makeCmEditorComTabRpRuleWithOptions } from '../../lib/rules';

export const CmEditorComTabRpAllowSymbolsCheckbox = ({
  rule,
  options,
  isUnnecessary,
  onChange,
}: {
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  isUnnecessary: boolean;
  onChange: (rule: CmComTextReplacementRule) => void;
}) => (
  <IconCheckbox
    className={isUnnecessary ? 'text-xKO' : undefined}
    checked={options.allowSymbols}
    postfix={translateEditorBase(EditorLocaleKey.CmRpAllowSymbols)}
    onChange={() => onChange(makeCmEditorComTabRpRuleWithOptions(rule, { allowSymbols: !options.allowSymbols }))}
  />
);
