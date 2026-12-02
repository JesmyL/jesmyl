import { translateTop } from '#basis/locale';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { useAtomValue } from 'atomaric';
import { useState } from 'react';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { toast } from 'sonner';
import { indexSshConnectionsAtom, indexSshEditingKeyAtom, type IndexSshSavedConnection } from '../model/model';
import { indexSshConnect } from './connectSsh';
import { indexSshSaveConnection } from './saved';

export const useIndexSshConnectForm = () => {
  const editingKey = useAtomValue(indexSshEditingKeyAtom);
  const connections = useAtomValue(indexSshConnectionsAtom);
  const editing = editingKey == null ? null : (connections.find(row => row.key === editingKey)?.value ?? null);

  const [name, setName] = useState(editing?.name ?? '');
  const [host, setHost] = useState(editing?.host ?? '');
  const [port, setPort] = useState(`${editing?.port ?? 22}`);
  const [login, setLogin] = useState(editing?.login ?? '');
  const [password, setPassword] = useState(editing?.password ?? '');
  const [isRemember, setRemember] = useState(false);
  const [isPending, setPending] = useState(false);

  const takeValue = (): IndexSshSavedConnection => ({
    name: name.trim() || undefined,
    host,
    port: Number(port) || 22,
    login,
    password,
  });

  const connect = async () => {
    setPending(true);
    await indexSshConnect({ ...takeValue(), remember: isRemember });
    setPending(false);
  };

  const save = async () => {
    if (editingKey == null || editing == null) return;

    setPending(true);
    try {
      await indexSshSaveConnection({ ...takeValue(), fingerprint: editing?.fingerprint }, editingKey);
      indexSshEditingKeyAtom.set(null);
    } catch {
      toast(translateTop(TopKey.SshSaveError), makeToastKOMoodConfig());
    } finally {
      setPending(false);
    }
  };

  return {
    isEditing: editing != null,
    name,
    setName,
    host,
    setHost,
    port,
    setPort,
    login,
    setLogin,
    password,
    setPassword,
    isRemember,
    setRemember,
    isPending,
    connect,
    save,
  };
};
