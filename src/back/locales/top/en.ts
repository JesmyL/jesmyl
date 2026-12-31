import { Langi } from 'shared/api';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { LocaleTop } from 'shared/model/+locale/top';
import { convertObjectToArray } from 'shared/utils/object.utils';

export const localeTopEn = convertObjectToArray<LocaleTop<Langi.En>>({
  [TopKey.Langi]: Langi.En,
  [TopKey.LocaleVersion]: 0,

  [TopKey.EnterRoleName]: 'Enter a name for the role',
  [TopKey.NewRole]: 'New role',

  [TopKey.SshConnection]: 'SSH connection',
  [TopKey.SshHost]: 'Host',
  [TopKey.SshPort]: 'Port',
  [TopKey.SshLogin]: 'Login',
  [TopKey.SshPassword]: 'Password',
  [TopKey.SshConnect]: 'Connect',
  [TopKey.SshConnected]: 'Connected',
  [TopKey.SshConnectionError]: 'Connection error: $e',
  [TopKey.SshSessionClosed]: 'Session closed',
  [TopKey.SshSavedConnections]: 'Saved connections',
  [TopKey.SshCommandPlaceholder]: 'Type a command…',
  [TopKey.SshForgetConfirm]: 'Forget the $h connection?',
  [TopKey.SshCryptoPassword]: 'Crypto password',
  [TopKey.SshWrongCryptoPassword]: 'Wrong crypto password',
  [TopKey.SshRemember]: 'Remember',
  [TopKey.SshSaveError]: 'Save error',
  [TopKey.SshUnlock]: 'Unlock',
  [TopKey.SshRetry]: 'Retry',
  [TopKey.SshBridgeConnected]: 'Bridge connected',
  [TopKey.SshBridgeConnecting]: 'Connecting to bridge…',
  [TopKey.SshBridgeUnavailable]: 'Bridge unavailable',

  [TopKey.SshAddAccount]: 'Add account',
  [TopKey.SshAccountName]: 'Account name',
  [TopKey.SshRepeatPassword]: 'Repeat password',
  [TopKey.SshPasswordsMismatch]: 'Passwords do not match',
  [TopKey.SshConnectionName]: 'Connection name',
  [TopKey.SshMainAccount]: 'Main',
  [TopKey.CmSchEvComProblemPush]: 'Receive push notifications about song errors in events',
  [TopKey.CheckKey]: 3.16,
});
