import { translateTop } from '#basis/locale';
import { useConfirm } from '#shared/ui/modal';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { useAtomValue } from 'atomaric';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { indexSshConnect } from '../lib/connectSsh';
import { indexSshForgetConnection } from '../lib/saved';
import { indexSshForgetOpenTab } from '../lib/sshOpenTabs';
import { indexSshConnectionsAtom, indexSshEditingKeyAtom, type IndexSshStoredConnection } from '../model/model';

export const IndexSshSavedConnections = () => {
  const connections = useAtomValue(indexSshConnectionsAtom);
  const confirm = useConfirm();

  const forget = async (connection: IndexSshStoredConnection) => {
    const isConfirmed = await confirm(translateTop(TopKey.SshForgetConfirm, { h: connection.value.host }));
    if (!isConfirmed) return;

    await indexSshForgetConnection(connection.key);
    if (indexSshEditingKeyAtom.get() === connection.key) indexSshEditingKeyAtom.set(null);
    await indexSshForgetOpenTab(connection.key);
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-1 rounded-lg border border-x4/60 bg-x2/30 p-2">
      <div className="text-sm opacity-70">{translateTop(TopKey.SshSavedConnections)}</div>
      {connections.map(connection => (
        <div
          key={connection.key}
          className="flex min-w-0 items-center gap-2"
        >
          <div className="min-w-0 flex-1 truncate text-xs">
            {connection.value.name || `${connection.value.host}:${connection.value.port}`}
          </div>
          <TheIconButton
            icon="ArrowRight01"
            onClick={() => indexSshConnect({ ...connection.value, remember: false, savedKey: connection.key })}
          />
          <TheIconButton
            icon="PencilEdit01"
            onClick={() => indexSshEditingKeyAtom.set(connection.key)}
          />
          <TheIconButton
            icon="Delete02"
            onClick={() => forget(connection)}
          />
        </div>
      ))}
    </div>
  );
};
