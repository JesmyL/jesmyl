import { translateEditorBase } from '#basis/locale';
import { makeToastOKMoodConfig } from '#shared/ui/modal';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { toast } from 'sonner';
import { makeCmEditorComTabRpRuleWithOptions } from './rules';

export const cmEditorComTabRpShowCleanToast = (
  takeRule: () => CmComTextReplacementRule | und,
  onChange: (rule: CmComTextReplacementRule) => void,
) =>
  toast(translateEditorBase(EditorLocaleKey.CmRpNoErrorsLeft), {
    ...makeToastOKMoodConfig(),
    action: {
      label: translateEditorBase(EditorLocaleKey.CmRpUnlockRule),
      onClick: () => {
        const rule = takeRule();
        if (rule) onChange(makeCmEditorComTabRpRuleWithOptions(rule, { disabled: false }));
      },
    },
  });
