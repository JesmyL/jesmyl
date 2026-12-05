import { toast } from 'sonner';
import { useEffect, useRef } from 'react';
import { checkCmEditorComTabRpCanShowCleanToast } from './cleanToastGate';
import { cmEditorComTabRpShowCleanToast } from './showRpCleanToast';
import { ICmEditorComTabRpCleanToastEffectArgs } from './useRpCleanToast.model';

export const useCmEditorComTabRpCleanToast = ({
  rulei,
  rule,
  options,
  hasErrors,
  isError,
  isLoading,
  onChange,
}: ICmEditorComTabRpCleanToastEffectArgs) => {
  const baselineRef = useRef<boolean | nil>(null);
  const onChangeRef = useRef(onChange);
  const ruleRef = useRef(rule);
  const toastIdRef = useRef<string | number | und>(undefined);
  onChangeRef.current = onChange;
  ruleRef.current = rule;

  useEffect(() => {
    baselineRef.current = null;
    return () => {
      if (toastIdRef.current !== undefined) toast.dismiss(toastIdRef.current);
      toastIdRef.current = undefined;
    };
  }, [rulei]);

  useEffect(() => {
    if (isError || isLoading || !rule || typeof options === 'string') return;

    const prev = baselineRef.current;
    baselineRef.current = hasErrors;
    if (!checkCmEditorComTabRpCanShowCleanToast(prev, !hasErrors, options.disabled)) return;

    toastIdRef.current = cmEditorComTabRpShowCleanToast(
      () => ruleRef.current,
      rule => onChangeRef.current(rule),
    );
  }, [hasErrors, isError, isLoading, options, rule]);
};
