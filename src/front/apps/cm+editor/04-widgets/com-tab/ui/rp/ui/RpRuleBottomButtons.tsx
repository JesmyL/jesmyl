import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { makeCmEditorComTabRpRuleWithOptions } from '../lib/rules';
import { ICmEditorComTabRpBottomButtonsProps } from './RpRuleBottomButtons.model';
import { CmEditorComTabRpRuleDeleteButton } from './RpRuleDeleteButton';

export const CmEditorComTabRpBottomButtons = ({
  ccom,
  rules,
  rulei,
  rule,
  options,
  hasBlockingErrors,
  onChange,
}: ICmEditorComTabRpBottomButtonsProps) => {
  const { disabled } = options;
  const isUnlockBlocked = disabled && hasBlockingErrors;

  const onClick = () => {
    if (!disabled) return onChange(makeCmEditorComTabRpRuleWithOptions(rule, { disabled: true }));

    onChange(makeCmEditorComTabRpRuleWithOptions(rule, { disabled: false }));
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        icon={disabled ? 'CheckmarkSquare02' : 'Cancel02'}
        className="mt-2 self-start"
        disabled={isUnlockBlocked}
        disabledReason={isUnlockBlocked ? translateEditorBase(EditorLocaleKey.CmRpHasErrors) : undefined}
        onClick={onClick}
      >
        {translateEditorBase(disabled ? EditorLocaleKey.CmRpEnableRule : EditorLocaleKey.CmRpDisableRule)}
      </Button>
      <CmEditorComTabRpRuleDeleteButton
        ccom={ccom}
        rules={rules}
        rulei={rulei}
      />
    </div>
  );
};
