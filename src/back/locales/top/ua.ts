import { Langi } from 'shared/api';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { LocaleTop } from 'shared/model/+locale/top';
import { convertObjectToArray } from 'shared/utils/object.utils';

export const localeTopUa = convertObjectToArray<LocaleTop<Langi.Ua>>({
  [TopKey.Langi]: Langi.Ua,
  [TopKey.LocaleVersion]: 0,

  [TopKey.EnterRoleName]: 'Введіть назву для ролі',
  [TopKey.NewRole]: 'Нова роль',

  [TopKey.SshConnection]: 'SSH підключення',
  [TopKey.SshHost]: 'Хост',
  [TopKey.SshPort]: 'Порт',
  [TopKey.SshLogin]: 'Логін',
  [TopKey.SshPassword]: 'Пароль',
  [TopKey.SshConnect]: 'Підключитися',
  [TopKey.SshConnected]: 'Підключено',
  [TopKey.SshConnectionError]: 'Помилка підключення: $e',
  [TopKey.SshSessionClosed]: 'Сесію закрито',
  [TopKey.SshSavedConnections]: 'Збережені підключення',
  [TopKey.SshCommandPlaceholder]: 'Введіть команду…',
  [TopKey.SshForgetConfirm]: 'Забути підключення $h?',
  [TopKey.SshCryptoPassword]: 'Крипто-пароль',
  [TopKey.SshWrongCryptoPassword]: 'Невірний крипто-пароль',
  [TopKey.SshRemember]: 'Запам’ятати',
  [TopKey.SshSaveError]: 'Помилка збереження',
  [TopKey.SshUnlock]: 'Розблокувати',
  [TopKey.SshRetry]: 'Повторити',
  [TopKey.SshBridgeConnected]: 'Міст підключено',
  [TopKey.SshBridgeConnecting]: 'Підключення до мосту…',
  [TopKey.SshBridgeUnavailable]: 'Міст недоступний',

  [TopKey.SshAddAccount]: 'Додати обліковий запис',
  [TopKey.SshAccountName]: 'Назва облікового запису',
  [TopKey.SshRepeatPassword]: 'Повторіть пароль',
  [TopKey.SshPasswordsMismatch]: 'Паролі не збігаються',
  [TopKey.SshConnectionName]: 'Назва підключення',
  [TopKey.SshMainAccount]: 'Основна',
  [TopKey.CmSchEvComProblemPush]: 'Отримувати пуш про помилки пісень у подіях',
  [TopKey.CheckKey]: 3.16,
});
