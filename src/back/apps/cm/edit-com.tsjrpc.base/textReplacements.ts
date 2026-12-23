import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { backLocalePayload } from 'back/locales/back';
import { CmEditComTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com.tsjrpc.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { modifyCom } from './lib/modifiers';
import { makePerComFeedbackLabeler } from './lib/perComFeedbackLabel.utils';
import { takeCmComRpSaveRules } from './rpValidation';
import { editorLocales } from './rpValidation/editorLocales';

const takePerComFeedbackLabel = makePerComFeedbackLabeler();

export const cmEditComServerTsjrpcTextReplacements = {
  changeRp: modifyCom(
    AccessRightRule.CmComTextReplacements,
    (com, { rp }) => {
      const rules = takeCmComRpSaveRules(com, rp);

      com.rp = rules.length ? rules : null;

      return takePerComFeedbackLabel(com.w, () =>
        backLocalePayload(langi => editorLocales[langi][EditorLocaleKey.CmRpRulesSaved]),
      );
    },
    true,
  ),
} satisfies ServerTsjrpcSatisfy<CmEditComTsjrpcModel>;
