import { UserLogin } from 'shared/api';
import { UserInfoDictRow } from 'shared/model/index/user.model';
import { indexTsjrpcClientMethods } from '../tsjrpc/tsjrpc.methods';
import { indexAppUserInfoDictAtom } from './atoms';

let userInfoDictRequest: Promise<PRecord<UserLogin, UserInfoDictRow>> | null = null;

export const loadUserInfoDict = () =>
  (userInfoDictRequest ??= indexTsjrpcClientMethods
    .getUserInfoDict_1()
    .then(dict => {
      indexAppUserInfoDictAtom.set(dict);
      return dict;
    })
    .catch(error => {
      userInfoDictRequest = null;
      throw error;
    }));
