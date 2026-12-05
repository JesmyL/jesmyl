import { isCmEditorComTabRpFullyClean } from './cleanToastGate';
import { checkCmEditorComTabRpRuleErrors } from './checkRulePreviewErrors';
import { useCmEditorComTabRpCleanToast } from './useRpCleanToast';
import { ICmEditorComTabRpCleanToastArgs } from './useRpDisabledRuleBlockingState.model';

export const useCmEditorComTabRpDisabledRuleBlockingState = ({
  ccom,
  rules,
  rulei,
  rule,
  options,
  blocks,
  isError,
  isLoading,
  onChange,
}: ICmEditorComTabRpCleanToastArgs) => {
  const { hasPreviewErrors, hasErrors, hasAnyPreviewErrors } = checkCmEditorComTabRpRuleErrors(
    ccom,
    rules,
    rulei,
    options,
    blocks,
  );
  const hasBlockingErrors = isLoading || isError || hasErrors;
  const isFullyClean = isCmEditorComTabRpFullyClean(hasErrors, hasAnyPreviewErrors, blocks.length > 0);

  useCmEditorComTabRpCleanToast({ rulei, rule, options, hasErrors: !isFullyClean, isError, isLoading, onChange });

  return { hasPreviewErrors, hasBlockingErrors };
};
