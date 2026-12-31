import { UserAuth, UserId, UserLogin } from 'shared/api/complect/soki.model';
import { UserAccessRole, UserAccessRightRules } from './access-rights';

export type UserInfoDictRow = {
  id: UserId;
  l: UserLogin;
  ls?: UserLogin[];
  rights?: UserAccessRightRules;
  r?: UserAccessRole | nil;
  isSchEvProblemPush?: boolean;
  uauth: Pick<UserAuth, 'login' | 'fio' | 'nick' | 'email' | 'tgId'>;
};

export type ScheduleUserDisplayInfo = {
  id: UserId;
  l: UserLogin;
  uauth: Pick<UserAuth, 'login' | 'fio' | 'nick' | 'email' | 'tgAva'>;
};

export type UsersDisplayInfo = {
  id: UserId;
  l: UserLogin;
  uauth: Pick<UserAuth, 'login' | 'fio' | 'nick' | 'email'>;
};

export type UsersDisplayInfoQuery = {
  userIds?: UserId[];
  logins?: UserLogin[];
};
