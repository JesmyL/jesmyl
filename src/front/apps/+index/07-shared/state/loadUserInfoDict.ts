import { UserInfoUnsecure, UserLogin } from 'shared/api';
import { indexTsjrpcClientMethods } from '../tsjrpc/tsjrpc.methods';
import { indexAppUserInfoDictAtom } from './atoms';

let userInfoDictRequest: Promise<PRecord<UserLogin, UserInfoUnsecure>> | null = null;

export const loadUserInfoDict = () =>
  (userInfoDictRequest ??= indexTsjrpcClientMethods
    .getUserInfoDict()
    .then(dict => {
      indexAppUserInfoDictAtom.set(dict);
      return dict;
    })
    .catch(error => {
      userInfoDictRequest = null;
      throw error;
    }));
