import { translateTop } from '#basis/locale';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { indexTsjrpcClientMethods } from '$index/shared/tsjrpc';
import { SokiAuthLogin } from 'shared/api';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';

export const IndexUserListAccessRightsUserSchEvProblemPush = ({
  userLogin,
  isChecked,
}: {
  userLogin: SokiAuthLogin;
  isChecked: boolean;
}) => (
  <div className="mt-2 ml-3 flex items-center gap-2">
    <IconCheckbox
      checked={isChecked}
      onClick={() => indexTsjrpcClientMethods.updateUserSchEvProblemPush({ login: userLogin, value: !isChecked })}
    />
    <span>{translateTop(TopKey.CmSchEvComProblemPush)}</span>
  </div>
);
