import type { RawData, WebSocket } from 'ws';
import { closeSshSessionsOfClient, connectSshSession, disconnectSshSession, writeSshSession } from './core';
import { parseBridgeClientMessage } from './protocol';
import { sendBridgeMessage } from './pusher';

const handleMessage = async (ws: WebSocket, data: RawData) => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(data.toString());
  } catch {
    return;
  }

  const message = parseBridgeClientMessage(parsed);

  if (message == null) {
    sendBridgeMessage(ws, { kind: 'error', message: 'Malformed message' });
    return;
  }

  try {
    if (message.kind === 'connect') {
      const { id, fingerprint } = await connectSshSession(message.params, ws, message.expectedFingerprint);

      if (ws.readyState !== ws.OPEN) {
        disconnectSshSession(id, ws);
        return;
      }

      sendBridgeMessage(ws, {
        kind: 'connected',
        id,
        fingerprint,
        ...(message.nonce == null ? {} : { nonce: message.nonce }),
      });
      return;
    }

    if (message.kind === 'write') {
      writeSshSession(message.id, message.data, ws);
      return;
    }

    disconnectSshSession(message.id, ws);
  } catch (error) {
    sendBridgeMessage(ws, {
      kind: 'error',
      message: `${error}`,
      ...(message.kind === 'connect' && message.nonce != null ? { nonce: message.nonce } : {}),
    });
  }
};

export const attachBridgeSocket = (ws: WebSocket) => {
  ws.on('message', data => void handleMessage(ws, data));

  const forget = () => closeSshSessionsOfClient(ws);

  ws.on('close', forget);
  ws.on('error', forget);
};
