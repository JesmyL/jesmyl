import { Langi } from 'shared/api';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { LocaleTop } from 'shared/model/+locale/top';
import { convertObjectToArray } from 'shared/utils/object.utils';

export const localeTopRu = convertObjectToArray<LocaleTop<Langi.Ru>>({
  [TopKey.Langi]: Langi.Ru,
  [TopKey.LocaleVersion]: 0,

  [TopKey.EnterRoleName]: 'Введите название для роли',
  [TopKey.NewRole]: 'Новая роль',

  [TopKey.SshConnection]: 'SSH подключение',
  [TopKey.SshHost]: 'Хост',
  [TopKey.SshPort]: 'Порт',
  [TopKey.SshLogin]: 'Логин',
  [TopKey.SshPassword]: 'Пароль',
  [TopKey.SshConnect]: 'Подключиться',
  [TopKey.SshConnected]: 'Подключено',
  [TopKey.SshConnectionError]: 'Ошибка подключения: $e',
  [TopKey.SshSessionClosed]: 'Сессия закрыта',
  [TopKey.SshSavedConnections]: 'Сохранённые подключения',
  [TopKey.SshCommandPlaceholder]: 'Введите команду…',
  [TopKey.SshForgetConfirm]: 'Забыть подключение $h?',
  [TopKey.SshCryptoPassword]: 'Крипто-пароль',
  [TopKey.SshWrongCryptoPassword]: 'Неверный крипто-пароль',
  [TopKey.SshRemember]: 'Запомнить',
  [TopKey.SshSaveError]: 'Ошибка сохранения',
  [TopKey.SshUnlock]: 'Разблокировать',
  [TopKey.SshRetry]: 'Повторить',
  [TopKey.SshBridgeConnected]: 'Мост подключен',
  [TopKey.SshBridgeConnecting]: 'Подключение к мосту…',
  [TopKey.SshBridgeUnavailable]: 'Мост недоступен',

  [TopKey.SshAddAccount]: 'Добавить учетку',
  [TopKey.SshAccountName]: 'Название учетки',
  [TopKey.SshRepeatPassword]: 'Повторите пароль',
  [TopKey.SshPasswordsMismatch]: 'Пароли не совпадают',
  [TopKey.SshConnectionName]: 'Название подключения',
  [TopKey.SshMainAccount]: 'Основная',
  [TopKey.CmSchEvComProblemPush]: 'Получать пуш об ошибках песен в событиях',
  [TopKey.CheckKey]: 3.16,
});
