import { Client, ClientChannel } from 'ssh2';
import { WebSocket } from 'ws';

export const MAX_SESSIONS_PER_SOCKET = 10;
export const MAX_SESSIONS_GLOBAL = 100;

export type SshConnectParams = {
  host: string;
  port: number;
  login: string;
  password: string;
};

export type SshSession = {
  conn: Client;
  stream: ClientChannel;
  client: WebSocket;
};

export type SshSharesPusher = {
  output: (args: { id: number; chunk: string }, client: WebSocket) => unknown;
  closed: (args: { id: number; reason: string }, client: WebSocket) => unknown;
};
