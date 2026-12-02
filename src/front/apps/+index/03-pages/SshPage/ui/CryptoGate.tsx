import { translateTop } from '#basis/locale';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import type { SshAccountRow } from '$index/shared/state';
import { useEffect, useRef, useState } from 'react';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import {
  indexSshCreateAccount,
  indexSshMigrateLegacyVault,
  indexSshUnlockAccount,
  takeIndexSshAccounts,
} from '../lib/accounts';
import { indexSshStartAccountSession } from '../lib/accountSession';
import { IndexSshCryptoGateCreate } from './CryptoGateCreate';
import { IndexSshCryptoGateUnlock } from './CryptoGateUnlock';

const addAccountId = -1;

export const IndexSshCryptoGate = () => {
  const [accounts, setAccounts] = useState<SshAccountRow[]>([]);
  const [accountKey, setAccountKey] = useState<number | null>(null);
  const [isCreating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [isPending, setPending] = useState(false);
  const isBusy = useRef(false);

  useEffect(() => {
    void takeIndexSshAccounts().then(rows => {
      setAccounts(rows);
      setAccountKey(current => current ?? rows[0]?.key ?? null);
    });
  }, []);

  const runExclusive = async (task: () => Promise<void>) => {
    if (isBusy.current) return;

    isBusy.current = true;
    setPending(true);
    setError('');
    try {
      await task();
    } catch {
      setError(translateTop(TopKey.SshWrongCryptoPassword));
    } finally {
      isBusy.current = false;
      setPending(false);
    }
  };

  const unlock = (password: string) =>
    runExclusive(async () => {
      const targetKey = accountKey ?? accounts[0]?.key ?? null;
      const unlocked =
        targetKey == null
          ? await indexSshMigrateLegacyVault(password)
          : await indexSshUnlockAccount(targetKey, password);

      if (unlocked == null) {
        setError(translateTop(TopKey.SshAddAccount));
        return;
      }
      indexSshStartAccountSession(unlocked);
    });

  const create = (name: string, password: string) =>
    runExclusive(async () => indexSshStartAccountSession(await indexSshCreateAccount(name, password)));

  const selectAccount = (id: number | null | undefined) => {
    setError('');
    setCreating(id === addAccountId);
    if (id != null && id !== addAccountId) setAccountKey(id);
  };

  return (
    <div className="flex h-full items-center justify-center p-4">
      <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border border-x4/60 bg-x2/40 p-4">
        <div className="text-center text-lg">{translateTop(TopKey.SshCryptoPassword)}</div>
        <Dropdown
          items={[
            ...accounts.map(account => ({ id: account.key, title: account.name })),
            { id: addAccountId, title: translateTop(TopKey.SshAddAccount) },
          ]}
          id={isCreating ? addAccountId : accountKey}
          onSelectId={selectAccount}
        />
        {isCreating ? (
          <IndexSshCryptoGateCreate
            isPending={isPending}
            onCreate={create}
          />
        ) : (
          <IndexSshCryptoGateUnlock
            isPending={isPending}
            onUnlock={unlock}
          />
        )}
        {error && <div className="text-center text-sm text-xKO">{error}</div>}
      </div>
    </div>
  );
};
