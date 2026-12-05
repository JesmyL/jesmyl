import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { backLocalePayload } from 'back/locales/back';
import { CmEditComTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com.tsjrpc.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { modifyCom } from './lib/modifiers';
import { takeCmComRpSaveRules } from './rpValidation';
import { editorLocales } from './rpValidation/editorLocales';

export const cmEditComServerTsjrpcTextReplacements = {
  changeRp: modifyCom('COM_RP', (com, { rp }) => {
    const rules = takeCmComRpSaveRules(com, rp);

    com.rp = rules.length ? rules : null;

    return backLocalePayload(langi => editorLocales[langi][EditorLocaleKey.CmRpRulesSaved]);
  }),
} satisfies ServerTsjrpcSatisfy<CmEditComTsjrpcModel>;
