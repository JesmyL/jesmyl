import { currentLangiAtom } from '#basis/locale';
import { localizeBackLocaleErrorPayload } from 'shared/utils/locale/backLocaleError';
import { indexSshParseBridgeServerMessage, type IndexSshBridgeConnectParams } from './sshBridgeProtocol';
import { IndexSshBridgeSendGate, type IndexSshBridgeWaitMode } from './sshBridgeSendGate';
import { IndexSshBridgeSocket } from './sshBridgeSocket';

type SshBridgeHandlers = {
  onOpen: () => void;
  onClose: () => void;
  onOutput: (message: { id: number; chunk: string }) => void;
  onClosed: (message: { id: number; reason: string }) => void;
};

type PendingConnect = {
  resolve: (connection: { id: number; fingerprint: string }) => void;
  reject: (reason: string) => void;
  timeout: ReturnType<typeof setTimeout>;
};

type IndexSshBridgeConnectArgs = { params: IndexSshBridgeConnectParams; expectedFingerprint?: string };

const connectTimeoutMs = 20_000;
const emptyHandlers: SshBridgeHandlers = { onOpen() {}, onClose() {}, onOutput() {}, onClosed() {} };

export class IndexSshBridgeConnection {
  private readonly pending = new Map<string, PendingConnect>();
  private nonce = 0;
  private handlers = emptyHandlers;
  private readonly socket = new IndexSshBridgeSocket({
    onOpen: () => {
      this.gate.notifyOpen();
      this.handlers.onOpen();
    },
    onClose: () => {
      this.rejectPending('SSH bridge closed');
      this.handlers.onClose();
    },
    onMessage: data => this.handleMessage(data),
  });
  private readonly gate = new IndexSshBridgeSendGate(this.socket);

  start = () => this.socket.start();
  isOpen = () => this.socket.isOpen;
  whenOpen = (mode: IndexSshBridgeWaitMode) => this.gate.whenOpen(mode);

  setHandlers(handlers: Partial<SshBridgeHandlers>) {
    this.handlers = { ...emptyHandlers, ...handlers };
  }

  async connect(args: IndexSshBridgeConnectArgs, mode: IndexSshBridgeWaitMode) {
    await this.gate.whenOpen(mode);
    const nonce = `${++this.nonce}`;
    const { promise, resolve, reject } = Promise.withResolvers<{ id: number; fingerprint: string }>();
    const timeout = setTimeout(() => {
      this.pending.delete(nonce);
      reject('SSH bridge connect timeout');
    }, connectTimeoutMs);
    this.pending.set(nonce, { resolve, reject, timeout });
    this.socket.send({ kind: 'connect', params: args.params, expectedFingerprint: args.expectedFingerprint, nonce });
    return promise;
  }

  write = (args: { id: number; data: string }) => this.gate.sendWhenOpen({ kind: 'write', ...args });
  disconnect = (args: { id: number }) => this.gate.sendWhenOpen({ kind: 'disconnect', ...args });

  private rejectPending(reason: string) {
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timeout);
      pending.reject(reason);
    }

    this.pending.clear();
  }
  private handleMessage(data: string) {
    let parsed: unknown;

    try {
      parsed = JSON.parse(data);
    } catch {
      return;
    }

    const message = indexSshParseBridgeServerMessage(parsed);
    if (message == null) return;
    if (message.kind === 'output') return this.handlers.onOutput(message);
    if (message.kind === 'closed') return this.handlers.onClosed(message);
    if (message.nonce == null) return;

    const pending = this.pending.get(message.nonce);
    if (pending == null) return;

    this.pending.delete(message.nonce);
    clearTimeout(pending.timeout);

    if (message.kind === 'connected') pending.resolve({ id: message.id, fingerprint: message.fingerprint });
    else pending.reject(localizeBackLocaleErrorPayload(message.message, currentLangiAtom.get()));
  }
}

export const indexSshBridgeConnection = new IndexSshBridgeConnection();
