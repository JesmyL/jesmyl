import { UserLogin } from 'shared/api';
import { UserInfoDictRow } from 'shared/model/index/user.model';
import { objectLength } from 'shared/utils/object.utils';
import { twMerge } from 'tailwind-merge';
import { indexUserListTakeHasRules, indexUserListTakeTitle } from './userList.utils';

export const IndexUserListUserRow = ({
  userLogin,
  userInfo,
  onSelect,
}: {
  userLogin: UserLogin;
  userInfo: UserInfoDictRow;
  onSelect: (userLogin: UserLogin) => void;
}) => (
  <button
    className="pointer block w-full rounded-lg px-2 py-2 text-center even:bg-x2/40"
    onClick={() => onSelect(userLogin)}
  >
    <span
      className={twMerge(
        'inline-block max-w-full truncate align-middle',
        objectLength(userInfo) < 2 && 'opacity-70',
        indexUserListTakeHasRules(userInfo) && 'text-x7',
      )}
    >
      {indexUserListTakeTitle(userInfo)}
    </span>
  </button>
);
