import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { CmEditComTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com.tsjrpc.model';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { CRUDOperation } from 'shared/utils/index/utils';
import { takeCmComRpValidationConfig } from './validationConfig';

export const cmEditComServerTsjrpcRpValidation = {
  takeRpValidationConfig: async (_, tool) => {
    if (await throwIfNoUserAccessRight(tool.auth, AccessRightRule.CmCom, CRUDOperation.U)) throw '';

    return { value: takeCmComRpValidationConfig(tool.visitInfo?.langi) };
  },
} satisfies ServerTsjrpcSatisfy<CmEditComTsjrpcModel>;
