import { Button } from '#shared/components/ui/button';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CSSProperties } from 'react';
import { CmComTextReplacementRule } from 'shared/api';
import { withInsertedBeforei } from 'shared/utils';
import { makeCmEditorComTabRpSaveRules } from '../lib/persist';

type Props = {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
  rulei: number;
  style: CSSProperties;
};

export const CmEditorComTabRpRuleGapMoveButton = ({ ccom, rules, rulei, style }: Props) => (
  <Button
    icon="ArrowDataTransferVertical"
    className="col-start-2 self-center"
    style={style}
    onClick={() => makeCmEditorComTabRpSaveRules(ccom, withInsertedBeforei(rules, rulei - 1, rulei))}
  />
);
