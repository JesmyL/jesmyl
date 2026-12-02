import { useAuth } from './atoms';
import { useUserInfoDict } from './useUserInfoDict';

export const useIsTopUser = () => {
  const auth = useAuth();
  const userInfo = useUserInfoDict();

  return auth.login ? userInfo.byLogin.get(auth.login)?.r === 'TOP' : false;
};
