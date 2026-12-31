import { UserInfoUnsecureWithRole } from 'back/complect/model/user.model';
import { UserInfoDictRow } from 'shared/model/index/user.model';
import { makeUserAccessRightsByRole } from './makeUserAccessRights';

export const makeFrontUserInfo = async (userInfo: UserInfoUnsecureWithRole): Promise<UserInfoDictRow> => {
  const { id, l, ls, rights, r, isSchEvProblemPush, uauth } = userInfo;

  return {
    id,
    l,
    ...(ls && { ls }),
    rights: await makeUserAccessRightsByRole(r, rights),
    r,
    ...(isSchEvProblemPush === true && { isSchEvProblemPush }),
    uauth: {
      login: uauth.login,
      fio: uauth.fio,
      nick: uauth.nick,
      email: uauth.email,
      tgId: uauth.tgId,
    },
  };
};
