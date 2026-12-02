import { WebSocket } from 'ws';
import { SshSharesPusher } from './model';

const sshOutputFlushDelayMs = 80;

let sshSharesPusher: SshSharesPusher | nil = null;

export const bindSshSharesPusher = (pusher: SshSharesPusher) => {
  sshSharesPusher = pusher;
};

export const pushSshOutput = (id: number, chunk: string, client: WebSocket) => {
  sshSharesPusher?.output({ id, chunk }, client);
};

export const pushSshClosed = (id: number, reason: string, client: WebSocket) => {
  sshSharesPusher?.closed({ id, reason }, client);
};

export const makeSshOutputChunker = (id: number, client: WebSocket) => {
  let buffered = '';
  let timeout: ReturnType<typeof setTimeout> | nil = null;

  const flush = () => {
    if (timeout != null) clearTimeout(timeout);
    timeout = null;
    if (!buffered) return;

    const chunk = buffered;
    buffered = '';
    pushSshOutput(id, chunk, client);
  };

  return {
    push: (chunk: string) => {
      buffered += chunk;
      timeout ??= setTimeout(flush, sshOutputFlushDelayMs);
    },
    flush,
  };
};
