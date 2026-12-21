import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { selectPgCheckedExportableCom } from 'back/drizzle/ex/com.selectors';
import { backLocaleError } from 'back/locales/back';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { CmEditComTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com.tsjrpc.model';

export const cmEditComServerTsjrpcTakeComSlideChanges = {
  takeComSlideChanges: async ({ comw }, { auth }) => {
    if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmComCorrects, CRUDOperation.R)) throw '';

    const com = await selectPgCheckedExportableCom(comw);
    if (!com) throw backLocaleError(BackLocaleKey.CmComNotFound);

    return { value: com.sc ?? null };
  },
} satisfies ServerTsjrpcSatisfy<CmEditComTsjrpcModel>;
