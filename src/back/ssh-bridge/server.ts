import http from 'http';
import https from 'https';
import { WebSocketServer } from 'ws';
import { makeGreenLogText, makeRedLogText, makeYellowLogText } from 'back/utils.exec';
import { sshBridgePort } from 'shared/const/sshBridge';
import { makeBridgeSecureContext, takeBridgeTlsSnapshot } from './certs';
import { attachBridgeSocket } from './messages';
import { bindBridgePusher } from './pusher';

export const bridgePort = sshBridgePort;

const onHttpRequest = (_request: http.IncomingMessage, response: http.ServerResponse) => {
  response.writeHead(404);
  response.end();
};

export const startSshBridge = () => {
  bindBridgePusher();

  const wsServer = new WebSocketServer({ noServer: true });
  wsServer.on('connection', attachBridgeSocket);

  const tlsSnapshot = takeBridgeTlsSnapshot();
  const isTls = tlsSnapshot != null;

  const server = tlsSnapshot
    ? https.createServer(
        {
          key: tlsSnapshot.key,
          cert: tlsSnapshot.cert,
          SNICallback: (_servername, callback) => {
            const fresh = takeBridgeTlsSnapshot();

            try {
              callback(null, fresh ? makeBridgeSecureContext(fresh) : undefined);
            } catch (error) {
              callback(error as Error);
            }
          },
        },
        onHttpRequest,
      )
    : http.createServer(onHttpRequest);

  if (!isTls)
    console.warn(
      makeYellowLogText(`[SSH bridge] Сертификат не найден — запущен HTTP/WS на 0.0.0.0:${bridgePort} (dev-фолбэк)`),
    );

  server.on('upgrade', (request, socket, head) => {
    if (isTls) {
      const fresh = takeBridgeTlsSnapshot();

      if (fresh)
        try {
          (server as https.Server).setSecureContext(fresh);
        } catch {
          //
        }
    }

    wsServer.handleUpgrade(request, socket, head, ws => wsServer.emit('connection', ws, request));
  });

  server.listen(bridgePort, '0.0.0.0', () => {
    console.info(makeGreenLogText(`[SSH bridge] Слушает ${isTls ? 'wss' : 'ws'}://0.0.0.0:${bridgePort}`));
    console.warn(makeRedLogText('[SSH bridge] БЕЗ АУТЕНТИФИКАЦИИ: доступ определяется только знанием SSH-кредов цели'));
  });

  return server;
};
