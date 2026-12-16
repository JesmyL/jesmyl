import { UserInfoUnsecure } from 'shared/api';
import { UserInfoUnsecureWithRole } from 'back/complect/model/user.model';
import { makeUserAccessRightsByRole } from './makeUserAccessRights';

export const makeFrontUserInfo = async (userInfo: UserInfoUnsecureWithRole): Promise<UserInfoUnsecure> => {
  const { r, ...frontUserInfo } = userInfo;

  return {
    ...frontUserInfo,
    rights: await makeUserAccessRightsByRole(r, frontUserInfo.rights),
  };
};
