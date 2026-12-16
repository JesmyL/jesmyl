import { translateBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { indexAppUserRoleInfoDictAtom } from '$index/shared/state';
import { indexTsjrpcClientMethods } from '$index/shared/tsjrpc';
import { useAtomValue } from 'atomaric';
import { SokiAuthLogin } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { UserAccessRole } from 'shared/model/index/access-rights';
import { objectKeys } from 'shared/utils/object.utils';

export const IndexUserListAccessRightsUserRoleSelector = ({ userLogin }: { userLogin: SokiAuthLogin }) => {
  const userRightsAndRoles = useAtomValue(indexAppUserRoleInfoDictAtom);

  if (!userRightsAndRoles) return;

  // Селектор назначения роли: не показывает текущую роль пользователя.
  return (
    <div className="flex gap-3 mb-5 ml-3">
      <Dropdown<UserAccessRole>
        items={objectKeys(userRightsAndRoles).map(id => ({ id, title: id }))}
        nullTitle={translateBase(BaseLocaleKey.WithoutRole)}
        onSelectId={role => indexTsjrpcClientMethods.updateUserAccessRole_1({ login: userLogin, role })}
        triggerNode={() => (
          <Button
            asSpan
            className="min-w-0 shrink"
          >
            {translateBase(BaseLocaleKey.Role)}
          </Button>
        )}
      />
    </div>
  );
};
