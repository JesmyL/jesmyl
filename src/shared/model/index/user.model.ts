import { UserInfoUnsecure } from 'shared/api/complect/soki.model';
import { UserAccessRole } from './access-rights';

export type UserInfoDictRow = UserInfoUnsecure & { r?: UserAccessRole | nil };
