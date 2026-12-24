import { TsjrpcClient } from '#basis/tsjrpc/Tsjrpc.client';
import { CmEditComExternalsTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-externals.tsjrpc.model';

export const cmUsersDisplayInfoClient = new (class CmEditComExt extends TsjrpcClient<
  Pick<CmEditComExternalsTsjrpcModel, 'getCmUsersDisplayInfo'>
> {
  constructor() {
    super({ scope: 'CmEditComExt' });
  }
})();
