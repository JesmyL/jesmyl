import { UserInfoDictRow } from 'shared/model/index/user.model';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { objectValues } from 'shared/utils/object.utils';
import { takeUserAuthName } from 'shared/utils/user.utils';

export const indexUserListTakeHasRules = (userInfo: UserInfoDictRow | nil): boolean =>
  objectValues(userInfo?.rights ?? {}).some(checkIsNotNil);

// Роль в списке — только инертные отображаемые данные по решению разработчика, не критерий видимости.
export const indexUserListTakeTitle = (userInfo: UserInfoDictRow) =>
  `${takeUserAuthName(userInfo.uauth)}${userInfo.r ? ` (${userInfo.r})` : ''}`;
