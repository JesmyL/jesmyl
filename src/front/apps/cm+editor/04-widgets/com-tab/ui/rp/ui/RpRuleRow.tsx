import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CSSProperties } from 'react';
import { CmComTextReplacementRule } from 'shared/api';
import { twMerge } from 'tailwind-merge';
import { checkCmEditorComTabRpRuleHasErrors } from '../lib/checkRuleErrors';
import { checkCmEditorComTabRpRuleParticipatesLine } from '../lib/checkRuleParticipatesLine';
import { makeCmEditorComTabRpRuleDisplayView } from '../lib/namedRuleView';
import { makeCmEditorComTabRpOptionsTitle } from '../lib/optionsTitle';
import { makeCmEditorComTabRpOptions } from '../lib/parseOptions';
import { CmEditorComTabRpLine } from '../lib/option.model';
import { cmEditorComTabRpOpenedRuleiAtom } from '../state/atoms';

type Props = {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
  line: CmEditorComTabRpLine;
  rule: CmComTextReplacementRule;
  rulei: number;
  isCulprit: boolean;
  style: CSSProperties;
};
export const CmEditorComTabRpRuleRow = ({ ccom, rules, line, rule, rulei, isCulprit, style }: Props) => {
  const options = makeCmEditorComTabRpOptions(rule[2]);
  const displayView = makeCmEditorComTabRpRuleDisplayView(rule, options);
  const isDisabled = typeof options !== 'string' && options.disabled;
  const isParticipating = checkCmEditorComTabRpRuleParticipatesLine(options, line);
  const hasErrors = isCulprit || checkCmEditorComTabRpRuleHasErrors(ccom, rules, rulei);
  const mutedClass = twMerge('text-x3', hasErrors && 'text-xKO');

  return (
    <div
      className={twMerge(
        'rounded border border-x3 p-2',
        isParticipating && 'border-x7',
        hasErrors && 'text-xKO',
        isDisabled && 'opacity-50',
      )}
      style={style}
    >
      <div
        className="min-w-0 pointer"
        onClick={() => cmEditorComTabRpOpenedRuleiAtom.set(rulei)}
      >
        <div className="truncate">{displayView.regExp}</div>
        <div className={twMerge('truncate', mutedClass)}>{displayView.replaceTo}</div>
        <div className={twMerge('truncate text-[0.8em]', mutedClass)}>{makeCmEditorComTabRpOptionsTitle(options)}</div>
      </div>
    </div>
  );
};
