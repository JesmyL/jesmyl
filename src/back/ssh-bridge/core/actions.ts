import { WebSocket } from 'ws';
import { cleanupSshSession } from './close';
import { takeOwnedSshSession, takeSshSessionIdsOfClient } from './store';

export const writeSshSession = (id: number, data: string, client: WebSocket) => {
  const session = takeOwnedSshSession(id, client);

  session.stream.write(data.endsWith('\n') ? data : `${data}\n`);
};

export const disconnectSshSession = (id: number, client: WebSocket) => {
  takeOwnedSshSession(id, client);
  cleanupSshSession(id);
};

export const closeSshSessionsOfClient = (client: WebSocket) => {
  takeSshSessionIdsOfClient(client).forEach(cleanupSshSession);
};
