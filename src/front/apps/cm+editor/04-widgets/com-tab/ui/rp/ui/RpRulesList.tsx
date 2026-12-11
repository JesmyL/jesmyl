import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { Fragment } from 'react';
import { cmEditorComTabRpEmptyRules } from '../lib/rules';
import { useCmEditorComTabRpLine } from '../lib/useRpLine';
import { CmEditorComTabRpRuleAddButton } from './RpRuleAddButton';
import { CmEditorComTabRpRuleGapMoveButton } from './RpRuleGapMoveButton';
import { CmEditorComTabRpRuleRow } from './RpRuleRow';

export const CmEditorComTabRpRulesList = ({
  ccom,
  culpritRuleis,
}: {
  ccom: EditableCom;
  culpritRuleis: Set<number>;
}) => {
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const { line } = useCmEditorComTabRpLine(rules);

  return (
    <div className="flex flex-col">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-1">
        {rules.map((rule, rulei) => (
          <Fragment key={rulei}>
            <CmEditorComTabRpRuleRow
              ccom={ccom}
              rules={rules}
              line={line}
              rule={rule}
              rulei={rulei}
              isCulprit={culpritRuleis.has(rulei)}
              style={{ gridRow: rulei + 1, gridColumn: 1 }}
            />
            {!rulei || (
              <CmEditorComTabRpRuleGapMoveButton
                ccom={ccom}
                rules={rules}
                rulei={rulei}
                style={{ gridRow: `${rulei} / span 2` }}
              />
            )}
          </Fragment>
        ))}
      </div>
      <CmEditorComTabRpRuleAddButton
        ccom={ccom}
        rules={rules}
      />
    </div>
  );
};
