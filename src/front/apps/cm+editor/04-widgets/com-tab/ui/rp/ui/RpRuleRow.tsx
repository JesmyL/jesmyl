import { Button } from '#shared/components/ui/button';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import { withInsertedBeforei } from 'shared/utils';
import { twMerge } from 'tailwind-merge';
import { checkCmEditorComTabRpRuleHasErrors } from '../lib/checkRuleErrors';
import { makeCmEditorComTabRpOptionsTitle } from '../lib/optionsTitle';
import { makeCmEditorComTabRpOptions } from '../lib/parseOptions';
import { makeCmEditorComTabRpSaveRules } from '../lib/persist';
import { cmEditorComTabRpOpenedRuleiAtom } from '../state/atoms';

type Props = {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
  rule: CmComTextReplacementRule;
  rulei: number;
  isCulprit: boolean;
};

export const CmEditorComTabRpRuleRow = ({ ccom, rules, rule, rulei, isCulprit }: Props) => {
  const options = makeCmEditorComTabRpOptions(rule[2]);
  const isDisabled = typeof options !== 'string' && options.disabled;
  const hasErrors = isCulprit || checkCmEditorComTabRpRuleHasErrors(ccom, rules, rulei);
  const mutedClass = twMerge('text-x3', hasErrors && 'text-xKO');

  return (
    <div
      className={twMerge(
        'flex items-center gap-2 border-b border-x3 py-1',
        hasErrors && 'text-xKO',
        isDisabled && 'opacity-50',
      )}
    >
      {!rulei || (
        <Button
          icon="ArrowDataTransferVertical"
          onClick={() => makeCmEditorComTabRpSaveRules(ccom, withInsertedBeforei(rules, rulei - 1, rulei))}
        />
      )}
      <div
        className="min-w-0 flex-1 pointer"
        onClick={() => cmEditorComTabRpOpenedRuleiAtom.set(rulei)}
      >
        <div className="truncate">{rule[0]}</div>
        <div className={twMerge('truncate', mutedClass)}>{rule[1]}</div>
        <div className={twMerge('truncate text-[0.8em]', mutedClass)}>{makeCmEditorComTabRpOptionsTitle(options)}</div>
      </div>
    </div>
  );
};
