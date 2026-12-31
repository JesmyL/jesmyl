import { Langi } from 'shared/api';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { LocaleTop } from 'shared/model/+locale/top';
import { convertObjectToArray } from 'shared/utils/object.utils';

export const localeTopKz = convertObjectToArray<LocaleTop<Langi.Kz>>({
  [TopKey.Langi]: Langi.Kz,
  [TopKey.LocaleVersion]: 0,

  [TopKey.EnterRoleName]: 'Рөл үшін атау енгізіңіз',
  [TopKey.NewRole]: 'Жаңа рөл',

  [TopKey.SshConnection]: 'SSH қосылымы',
  [TopKey.SshHost]: 'Хост',
  [TopKey.SshPort]: 'Порт',
  [TopKey.SshLogin]: 'Логин',
  [TopKey.SshPassword]: 'Құпия сөз',
  [TopKey.SshConnect]: 'Қосылу',
  [TopKey.SshConnected]: 'Қосылды',
  [TopKey.SshConnectionError]: 'Қосылу қатесі: $e',
  [TopKey.SshSessionClosed]: 'Сессия жабылды',
  [TopKey.SshSavedConnections]: 'Сақталған қосылымдар',
  [TopKey.SshCommandPlaceholder]: 'Пәрменді енгізіңіз…',
  [TopKey.SshForgetConfirm]: '$h қосылымын ұмыту керек пе?',
  [TopKey.SshCryptoPassword]: 'Крипто-құпия сөз',
  [TopKey.SshWrongCryptoPassword]: 'Қате крипто-құпия сөз',
  [TopKey.SshRemember]: 'Есте сақтау',
  [TopKey.SshSaveError]: 'Сақтау қатесі',
  [TopKey.SshUnlock]: 'Құлпын ашу',
  [TopKey.SshRetry]: 'Қайталау',
  [TopKey.SshBridgeConnected]: 'Көпір қосылды',
  [TopKey.SshBridgeConnecting]: 'Көпірге қосылуда…',
  [TopKey.SshBridgeUnavailable]: 'Көпір қолжетімсіз',

  [TopKey.SshAddAccount]: 'Аккаунт қосу',
  [TopKey.SshAccountName]: 'Аккаунт атауы',
  [TopKey.SshRepeatPassword]: 'Құпия сөзді қайталаңыз',
  [TopKey.SshPasswordsMismatch]: 'Құпия сөздер сәйкес келмейді',
  [TopKey.SshConnectionName]: 'Қосылым атауы',
  [TopKey.SshMainAccount]: 'Негізгі',
  [TopKey.CmSchEvComProblemPush]: 'Іс-шаралардағы ән қателері туралы пуш алу',
  [TopKey.CheckKey]: 3.16,
});
