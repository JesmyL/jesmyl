import { indexIDB } from '$index/shared/state';
import { indexSshAccountKeyAtom } from '../model/model';

export const takeIndexSshOpenTabs = () => indexIDB.tb.sshOpenTabs.toArray();

const takeIndexSshAccountKey = () => {
  const accountKey = indexSshAccountKeyAtom.get();
  if (accountKey == null) throw 'ssh account is locked';

  return accountKey;
};

const takeOwnTabRows = async (savedKey: number, accountKey: number) => {
  const rows = await indexIDB.tb.sshOpenTabs.where('savedKey').equals(savedKey).toArray();

  return rows.filter(row => row.accountKey == null || row.accountKey === accountKey);
};

export const indexSshRememberOpenTab = async (savedKey: number) => {
  const accountKey = takeIndexSshAccountKey();
  const known = await takeOwnTabRows(savedKey, accountKey);
  if (known.length) {
    await Promise.all(
      known.filter(row => row.accountKey == null).map(row => indexIDB.tb.sshOpenTabs.update(row.key, { accountKey })),
    );
    return;
  }

  await indexIDB.tb.sshOpenTabs.add({ savedKey, accountKey });
};

export const indexSshForgetOpenTab = async (savedKey: number) => {
  const rows = await takeOwnTabRows(savedKey, takeIndexSshAccountKey());
  await Promise.all(rows.map(row => indexIDB.tb.sshOpenTabs.delete(row.key)));
};
