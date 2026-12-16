import { CRUDOperation } from 'shared/utils/index/utils';

export const indexUserListAccessRightsCrudOperationLabels: Record<CRUDOperation, string> = {
  [CRUDOperation.C]: 'C',
  [CRUDOperation.R]: 'R',
  [CRUDOperation.U]: 'U',
  [CRUDOperation.D]: 'D',
};
