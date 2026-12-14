import { TsjrpcClient } from '#basis/tsjrpc/Tsjrpc.client';
import { CmEditComExternalsTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-externals.tsjrpc.model';

export const cmMeetingEventComProblemsClient = new (class CmEditComExt extends TsjrpcClient<
  Pick<CmEditComExternalsTsjrpcModel, 'getSchEvComProblems'>
> {
  constructor() {
    super({ scope: 'CmEditComExt' });
  }
})();
