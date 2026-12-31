import { translateBase, translateTop } from '#basis/locale';
import { DebouncedSearchInput } from '#shared/ui/DebouncedSearchInput';
import { Modal, ModalBody, ModalHeader, usePrompt } from '#shared/ui/modal';
import { PageContainerConfigurer } from '#shared/ui/phase-container/PageContainerConfigurer';
import { BottomPopup } from '#shared/ui/popup/bottom-popup/BottomPopup';
import { BottomPopupItem } from '#shared/ui/popup/bottom-popup/BottomPopupItem';
import { WithAtomTruthfulValue } from '#shared/ui/WithAtomTruthfulValue';
import { WithAtomValue } from '#shared/ui/WithAtomValue';
import {
  indexAppUserInfoDictAtom,
  indexAppUserRoleInfoDictAtom,
  indexOpenAccessRoleRedactorAtom,
} from '$index/shared/state/atoms';
import { indexTsjrpcClientMethods } from '$index/shared/tsjrpc/tsjrpc.methods';
import { atom, useAtomValue } from 'atomaric';
import { useEffect, useMemo, useState } from 'react';
import type { UserLogin } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import type { UserInfoDictRow } from 'shared/model/index/user.model';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { checkUserAccessRight } from 'shared/utils/index/utils';
import { objectEntries, objectKeys } from 'shared/utils/object.utils';
import { takeUserAuthName } from 'shared/utils/user.utils';
import { twMerge } from 'tailwind-merge';
import { IndexUserListAccessRightsUpdateTable } from './AccessRightsUpdateTable';
import { IndexUserListAccessRightsUserPushCheck } from './UserPushCheck';
import { IndexUserListAccessRightsUserRoleSelector } from './UserRoleSelector';
import { IndexUserListAccessRightsUserSchEvProblemPush } from './SchEvProblemPushCheck';
import { IndexUserListUserRow } from './UserListRow';
import { indexUserListTakeHasRules } from './userList.utils';

// Собирает строку для поиска по пользователю: имя, логины и данные авторизации.
const takeUserSearchText = (userInfo: UserInfoDictRow) =>
  [
    userInfo.l,
    ...(userInfo.ls ?? []),
    userInfo.uauth.login,
    userInfo.uauth.fio,
    userInfo.uauth.nick,
    userInfo.uauth.email,
    userInfo.uauth.tgId,
  ]
    .filter(checkIsNotNil)
    .join(' ')
    .toLowerCase();

const takeUserSortWeight = (userInfo: UserInfoDictRow | nil) =>
  userInfo?.r ? 0 : indexUserListTakeHasRules(userInfo) ? 1 : 2;

// Сортирует пользователей: сначала пользователи с ролью, затем пользователи с собственными правами, затем остальные; внутри группы — по имени.
const compareUsersByRightsThenName = (
  [loginA, infoA]: [string, UserInfoDictRow | nil],
  [loginB, infoB]: [string, UserInfoDictRow | nil],
) =>
  takeUserSortWeight(infoA) - takeUserSortWeight(infoB) ||
  (takeUserAuthName(infoA?.uauth) || loginA).localeCompare(takeUserAuthName(infoB?.uauth) || loginB);

export function IndexUserListPage() {
  const userInfoDict = useAtomValue(indexAppUserInfoDictAtom);
  const roleInfoDict = useAtomValue(indexAppUserRoleInfoDictAtom);
  const prompt = usePrompt();
  const [searchTermAtom] = useState(() => atom(''));
  // Логин пользователя, для которого открыт нижний попап с правами и PUSH-проверкой.
  const [selectedUserLoginAtom] = useState(() => atom<UserLogin | null>(null));
  // Флаг открытия нижнего попапа с дополнительными действиями по ролям.
  const [isMoreOpenAtom] = useState(() => atom(false));
  const searchTerm = useAtomValue(searchTermAtom).trim().toLowerCase();
  // Отфильтрованный и отсортированный список пользователей пересчитывается только при смене данных или поиска.
  const userEntries = useMemo(
    () =>
      objectEntries(userInfoDict)
        .filter(
          ([, userInfo]) =>
            checkIsNotNil(userInfo) && (!searchTerm || takeUserSearchText(userInfo).includes(searchTerm)),
        )
        .sort(compareUsersByRightsThenName),
    [userInfoDict, searchTerm],
  );

  // При входе на страницу подтягиваем пользователей и роли, чтобы список и таблицы прав были полными.
  useEffect(() => {
    (async () => {
      indexAppUserInfoDictAtom.set(await indexTsjrpcClientMethods.getUserInfoDict_1());
      indexAppUserRoleInfoDictAtom.set(await indexTsjrpcClientMethods.getRoleUnfoDict_1());
    })();
  }, []);

  return (
    <>
      <PageContainerConfigurer
        className="index-access-rights"
        headClass="flex between w-full"
        head={
          <>
            {/* Поиск по пользователям: фильтрует список по имени и логинам. */}
            <DebouncedSearchInput
              className="debounced-searcher round-styled"
              placeholder={translateBase(BaseLocaleKey.Search)}
              termAtom={searchTermAtom}
            />
          </>
        }
        onMoreClick={isMoreOpenAtom.set}
        content={
          <>
            {/* Список пользователей: строка занимает всю ширину списка, содержимое центрируется текстом; клик открывает попап с правами и PUSH-проверкой. */}
            <div className="flex flex-col gap-1">
              {userEntries.map(([userLogin, userInfo]) => {
                if (!userInfo) return null;

                return (
                  <IndexUserListUserRow
                    key={userLogin}
                    userLogin={userLogin}
                    userInfo={userInfo}
                    onSelect={login => selectedUserLoginAtom.set(login)}
                  />
                );
              })}
            </div>

            {/* Редактор ролей доступен из нижнего попапа кнопки «ещё» в шапке страницы. */}
            <Modal
              openAtom={indexOpenAccessRoleRedactorAtom}
              className="z-1000"
            >
              <WithAtomValue atom={indexOpenAccessRoleRedactorAtom}>
                {role => (
                  <>
                    <ModalHeader>{role}</ModalHeader>
                    {role && (
                      <ModalBody>
                        <IndexUserListAccessRightsUpdateTable
                          onChange={({ operation, rule }) =>
                            indexTsjrpcClientMethods.updateRoleAccessRight_1({ operation, role, rule })
                          }
                          takeIsChecked={(rule, operation) =>
                            checkUserAccessRight(roleInfoDict?.[role]?.r, null, rule, operation)
                          }
                        />
                      </ModalBody>
                    )}
                  </>
                )}
              </WithAtomValue>
            </Modal>
          </>
        }
      />

      {/* Попап выбранного пользователя: селектор роли, таблица прав и PUSH-проверка его устройств. */}
      <WithAtomTruthfulValue atom={selectedUserLoginAtom}>
        {userLogin => {
          const userInfo = userInfoDict?.[userLogin];
          if (!userInfo) return null;

          return (
            <BottomPopup
              title={takeUserAuthName(userInfo.uauth)}
              onClose={selectedUserLoginAtom.reset}
            >
              <IndexUserListAccessRightsUserRoleSelector userLogin={userLogin} />

              <div className="ml-3">
                <IndexUserListAccessRightsUpdateTable
                  takeIsChecked={(rule, operation) => checkUserAccessRight(null, userInfo.rights, rule, operation)}
                  takeRuleClassName={rule => twMerge(checkIsNotNil(userInfo.rights?.[rule]) && 'text-x7')}
                  onChange={({ operation, rule }) =>
                    indexTsjrpcClientMethods.updateUserAccessRight_1({
                      login: userLogin,
                      operation,
                      rule,
                    })
                  }
                />
              </div>

              <IndexUserListAccessRightsUserSchEvProblemPush
                userLogin={userLogin}
                isChecked={userInfo.isSchEvProblemPush === true}
              />

              <IndexUserListAccessRightsUserPushCheck userId={userInfo.id} />
            </BottomPopup>
          );
        }}
      </WithAtomTruthfulValue>

      {/* Нижний попап дополнительных действий: создание роли и переход к редактированию существующих. */}
      <WithAtomTruthfulValue atom={isMoreOpenAtom}>
        <BottomPopup onClose={isMoreOpenAtom.reset}>
          <BottomPopupItem
            icon="PlusSign"
            title={translateBase(BaseLocaleKey.Role)}
            onClick={async () => {
              // Спрашиваем имя новой роли и сразу создаём её на сервере.
              const roleName = await prompt(translateTop(TopKey.EnterRoleName), translateTop(TopKey.NewRole));
              if (!roleName) return;
              return indexTsjrpcClientMethods.addNewAccessRole_1({ role: roleName as 'TOP' });
            }}
          />
          {/* Роль TOP всемогуща и не редактируется — в списке показываем только остальные роли. */}
          {!roleInfoDict ||
            objectKeys(roleInfoDict)
              .filter(role => role !== 'TOP')
              .map(role => (
                <BottomPopupItem
                  key={role}
                  icon="Edit02"
                  title={role}
                  onClick={() => indexOpenAccessRoleRedactorAtom.set(role)}
                />
              ))}
        </BottomPopup>
      </WithAtomTruthfulValue>
    </>
  );
}
