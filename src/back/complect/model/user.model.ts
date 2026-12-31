import { UserAccessRole } from 'shared/model/index/access-rights';
import { UserInfo, UserInfoUnsecure } from 'shared/api';

export type UserInfoWithRole = UserInfo & { r?: UserAccessRole | nil };

export type UserInfoUnsecureWithRole = UserInfoUnsecure & {
  r?: UserAccessRole | nil;
  isSchEvProblemPush?: boolean;
};
