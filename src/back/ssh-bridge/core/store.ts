import { backLocaleError } from 'back/locales/back';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { WebSocket } from 'ws';
import { SshSession } from './model';

const sshSessions = new Map<number, SshSession>();
let lastSshSessionId = 0;

export const takeNextSshSessionId = () => ++lastSshSessionId;

export const setSshSession = (id: number, session: SshSession) => sshSessions.set(id, session);

export const hasSshSession = (id: number) => sshSessions.has(id);

export const countSshSessions = () => sshSessions.size;

export const removeSshSession = (id: number) => {
  const session = sshSessions.get(id);
  if (session == null) return null;

  sshSessions.delete(id);

  return session;
};

export const takeOwnedSshSession = (id: number, client: WebSocket) => {
  const session = sshSessions.get(id);
  if (session == null) throw backLocaleError(BackLocaleKey.ValueNotFound);
  if (session.client !== client) throw backLocaleError(BackLocaleKey.NoAccess);

  return session;
};

export const takeSshSessionIdsOfClient = (client: WebSocket) =>
  [...sshSessions].filter(([, session]) => session.client === client).map(([id]) => id);
