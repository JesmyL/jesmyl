import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { selectPgCheckedExportableCom } from 'back/drizzle/ex/com.selectors';
import { backLocaleError } from 'back/locales/back';
import { Bool } from 'shared/enums';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { CmCom } from 'shared/const/cm/Com';
import { CmEditComTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com.tsjrpc.model';
import { makeRpPreview } from './makePreview';
import { takeRpOptionsStatuses } from './takeOptionsStatuses';

export const cmEditComServerTsjrpcRpPreview = {
  previewRp: async (args, tool) => {
    if (await throwIfNoUserAccessRight(tool.auth, AccessRightRule.CmCom, CRUDOperation.U)) throw '';

    const com = await selectPgCheckedExportableCom(args.comw, {});

    if (!com) throw backLocaleError(BackLocaleKey.CmComNotFound);

    return { value: makeRpPreview(new CmCom(com, null, null, Bool.False), args, tool.visitInfo?.langi) };
  },

  takeRpOptionsStatuses: async (args, tool) => {
    if (await throwIfNoUserAccessRight(tool.auth, AccessRightRule.CmCom, CRUDOperation.U)) throw '';

    const com = await selectPgCheckedExportableCom(args.comw, {});

    if (!com) throw backLocaleError(BackLocaleKey.CmComNotFound);

    return {
      value: takeRpOptionsStatuses(new CmCom(com, null, null, Bool.False), args, tool.visitInfo?.langi),
    };
  },
} satisfies ServerTsjrpcSatisfy<CmEditComTsjrpcModel>;
