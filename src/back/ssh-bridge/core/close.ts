import { pushSshClosed } from './push';
import { removeSshSession } from './store';

export const cleanupSshSession = (id: number) => {
  const session = removeSshSession(id);
  if (session == null) return null;

  session.stream.end();
  session.conn.end();

  return session;
};

export const closeSshSession = (id: number, reason: string) => {
  const session = cleanupSshSession(id);
  if (session == null) return;

  pushSshClosed(id, reason, session.client);
};
