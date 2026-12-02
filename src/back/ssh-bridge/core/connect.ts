import { backLocaleError } from 'back/locales/back';
import { createHash } from 'node:crypto';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { Client, ClientChannel } from 'ssh2';
import { WebSocket } from 'ws';
import { closeSshSession } from './close';
import { MAX_SESSIONS_GLOBAL, MAX_SESSIONS_PER_SOCKET, SshConnectParams, SshSession } from './model';
import { makeSshOutputChunker } from './push';
import {
  countSshSessions,
  hasSshSession,
  setSshSession,
  takeNextSshSessionId,
  takeSshSessionIdsOfClient,
} from './store';

const sshConnectTimeoutMs = 10_000;

const makeSshConnection = (params: SshConnectParams, expectedFingerprint: string | nil) => {
  const conn = new Client();
  let isSettled = false;
  let isHostKeyMismatch = false;
  let fingerprint: string | nil = null;
  let timeout: ReturnType<typeof setTimeout>;

  const ready = new Promise<{ stream: ClientChannel; fingerprint: string }>((resolve, reject) => {
    const fail = (reason: string) => {
      if (isSettled) return;
      isSettled = true;
      clearTimeout(timeout);
      conn.end();
      reject(isHostKeyMismatch ? backLocaleError(BackLocaleKey.SshHostKeyMismatch) : reason);
    };

    timeout = setTimeout(() => fail('SSH connection timeout'), sshConnectTimeoutMs);

    conn.on('ready', () =>
      conn.shell({ term: 'xterm' }, (error, stream) => {
        if (error) return fail(error.message);
        if (isSettled) return;
        if (fingerprint == null) return fail('SSH host key unavailable');

        isSettled = true;
        clearTimeout(timeout);
        resolve({ stream, fingerprint });
      }),
    );

    conn.on('error', error => fail(error.message));

    conn.connect({
      host: params.host,
      port: params.port,
      username: params.login,
      password: params.password,
      hostVerifier: (key: Buffer) => {
        fingerprint = createHash('sha256').update(key).digest('hex');
        if (expectedFingerprint == null) return true;

        isHostKeyMismatch = fingerprint !== expectedFingerprint;

        return !isHostKeyMismatch;
      },
    });
  });

  return { conn, ready };
};

export const connectSshSession = async (params: SshConnectParams, client: WebSocket, expectedFingerprint?: string) => {
  if (takeSshSessionIdsOfClient(client).length >= MAX_SESSIONS_PER_SOCKET)
    throw backLocaleError(BackLocaleKey.SshSessionsLimit);
  if (countSshSessions() >= MAX_SESSIONS_GLOBAL) throw backLocaleError(BackLocaleKey.SshSessionsLimit);

  const id = takeNextSshSessionId();
  const { conn, ready } = makeSshConnection(params, expectedFingerprint);
  const { stream, fingerprint } = await ready;
  const session: SshSession = { conn, stream, client };
  setSshSession(id, session);

  const outputChunker = makeSshOutputChunker(id, client);
  const pushChunk = (chunk: Buffer) => {
    if (hasSshSession(id)) outputChunker.push(chunk.toString());
  };

  stream.on('data', pushChunk);
  stream.stderr.on('data', pushChunk);
  stream.on('close', () => {
    outputChunker.flush();
    closeSshSession(id, '');
  });
  conn.on('close', () => closeSshSession(id, ''));
  conn.on('error', error => closeSshSession(id, error.message));

  return { id, fingerprint };
};
