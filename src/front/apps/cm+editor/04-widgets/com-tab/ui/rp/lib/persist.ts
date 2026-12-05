import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { CmComTextReplacementRule } from 'shared/api';
import { makeCmEditorComTabRpRulesWithDisabledErrors } from './persistRules';

export const makeCmEditorComTabRpSaveRules = (ccom: EditableCom, rules: CmComTextReplacementRule[]) =>
  cmEditComClientTsjrpcMethods.changeRp({
    comw: ccom.wid,
    rp: makeCmEditorComTabRpRulesWithDisabledErrors(ccom, rules),
  });
