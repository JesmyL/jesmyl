import { hostConfig } from 'shared/api/complect/hostConfig';
import { sshBridgePort } from 'shared/const/sshBridge';
import { indexSshBridgeStateAtom } from '../model/model';

type SshBridgeSocketEvents = {
  onOpen: () => void;
  onClose: () => void;
  onMessage: (data: string) => void;
};

const initialReconnectDelay = 500;
const maxReconnectDelay = 10_000;
const unavailableAfterFailures = 3;
const endpoints = [`wss://${hostConfig.host}:${sshBridgePort}`, `ws://${hostConfig.host}:${sshBridgePort}`];

export class IndexSshBridgeSocket {
  private socket: WebSocket | null = null;
  private endpointIndex = 0;
  private hasOpened = false;
  private failedAttempts = 0;
  private reconnectDelay = initialReconnectDelay;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private isStarted = false;
  constructor(private readonly events: SshBridgeSocketEvents) {}

  start = () => {
    if (this.isStarted) return;
    this.isStarted = true;
    this.open();
  };
  get isOpen() {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  send(message: unknown) {
    if (!this.isOpen) return;
    this.socket?.send(JSON.stringify(message));
  }

  private open() {
    this.reconnectTimeout = null;
    const url = endpoints[this.endpointIndex];
    let socket: WebSocket;

    try {
      socket = new WebSocket(url);
    } catch {
      this.handleClose(null);
      return;
    }

    this.socket = socket;
    socket.onopen = () => {
      this.hasOpened = true;
      this.endpointIndex = 0;
      this.failedAttempts = 0;
      this.reconnectDelay = initialReconnectDelay;
      indexSshBridgeStateAtom.set('connected');
      this.events.onOpen();
    };
    socket.onmessage = event => this.events.onMessage(`${event.data}`);
    socket.onclose = () => this.handleClose(socket);
    socket.onerror = () => {
      if (socket.readyState !== WebSocket.CONNECTING) socket.close();
    };
  }
  private handleClose(socket: WebSocket | null) {
    if (socket !== null && this.socket !== socket) return;

    this.socket = null;
    this.events.onClose();

    if (this.hasOpened) {
      this.hasOpened = false;
      this.endpointIndex = 0;
      this.failedAttempts = 1;
      indexSshBridgeStateAtom.set('connecting');
      this.scheduleReconnect();
      return;
    }

    const nextEndpointIndex = this.endpointIndex + 1;
    if (nextEndpointIndex < endpoints.length) {
      this.endpointIndex = nextEndpointIndex;
      this.open();
      return;
    }

    this.endpointIndex = 0;
    this.failedAttempts += 1;
    indexSshBridgeStateAtom.set(this.failedAttempts >= unavailableAfterFailures ? 'unavailable' : 'connecting');
    this.scheduleReconnect();
  }
  private scheduleReconnect() {
    if (this.reconnectTimeout !== null) return;

    this.reconnectTimeout = setTimeout(() => this.open(), this.reconnectDelay);
    this.reconnectDelay = Math.min(this.reconnectDelay * 2, maxReconnectDelay);
  }
}
