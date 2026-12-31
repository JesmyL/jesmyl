export const enum TopKey {
  Langi = 0,
  LocaleVersion = 1,

  /** Введите название для роли */
  EnterRoleName = 2,
  /** Новая роль */
  NewRole = 3,

  /** SSH подключение */
  SshConnection = 4,
  /** Хост */
  SshHost = 5,
  /** Порт */
  SshPort = 6,
  /** Логин */
  SshLogin = 7,
  /** Пароль */
  SshPassword = 8,
  /** Подключиться */
  SshConnect = 9,
  /** Подключено */
  SshConnected = 10,
  /** Ошибка подключения: $e */
  SshConnectionError = 11,
  /** Сессия закрыта */
  SshSessionClosed = 12,
  /** Сохранённые подключения */
  SshSavedConnections = 13,
  /** Введите команду… */
  SshCommandPlaceholder = 14,
  /** Забыть подключение $h? */
  SshForgetConfirm = 15,

  /** Крипто-пароль */
  SshCryptoPassword = 16,
  /** Неверный крипто-пароль */
  SshWrongCryptoPassword = 17,
  /** Запомнить */
  SshRemember = 18,
  /** Ошибка сохранения */
  SshSaveError = 19,
  /** Разблокировать */
  SshUnlock = 20,
  /** Повторить */
  SshRetry = 21,
  /** Мост подключен */
  SshBridgeConnected = 22,
  /** Подключение к мосту… */
  SshBridgeConnecting = 23,
  /** Мост недоступен */
  SshBridgeUnavailable = 24,

  /** Добавить учетку */
  SshAddAccount = 25,
  /** Название учетки */
  SshAccountName = 26,
  /** Повторите пароль */
  SshRepeatPassword = 27,
  /** Пароли не совпадают */
  SshPasswordsMismatch = 28,
  /** Название подключения */
  SshConnectionName = 29,
  /** Основная */
  SshMainAccount = 30,

  /** Получать пуш об ошибках песен в событиях */
  CmSchEvComProblemPush = 31,

  /** Служебный ключ сверки целостности словаря. */
  CheckKey = 32,
}
