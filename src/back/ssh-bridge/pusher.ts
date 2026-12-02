import { WebSocket } from 'ws';
import { bindSshSharesPusher } from './core';
import { stringifyBridgeMessage, type BridgeServerMessage } from './protocol';

export const sendBridgeMessage = (client: WebSocket, message: BridgeServerMessage) => {
  if (client.readyState !== client.OPEN) return;

  try {
    client.send(stringifyBridgeMessage(message));
  } catch {
    //
  }
};

export const bindBridgePusher = () =>
  bindSshSharesPusher({
    output: ({ id, chunk }, client) => sendBridgeMessage(client, { kind: 'output', id, chunk }),
    closed: ({ id, reason }, client) => sendBridgeMessage(client, { kind: 'closed', id, reason }),
  });
