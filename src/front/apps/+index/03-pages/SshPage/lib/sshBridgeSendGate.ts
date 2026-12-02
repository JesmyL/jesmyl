export type IndexSshBridgeWaitMode = 'manual' | 'auto';

export class IndexSshBridgeUnavailableError extends Error {}

const manualOpenTimeoutMs = 10_000;

type IndexSshBridgeOpenSender = {
  readonly isOpen: boolean;
  send: (message: unknown) => void;
};

export class IndexSshBridgeSendGate {
  private readonly openWaiters = new Set<() => void>();

  constructor(private readonly socket: IndexSshBridgeOpenSender) {}

  whenOpen(mode: IndexSshBridgeWaitMode) {
    if (this.socket.isOpen) return Promise.resolve();

    return new Promise<void>((resolve, reject) => {
      const waiter = () => {
        if (timer !== null) clearTimeout(timer);
        this.openWaiters.delete(waiter);
        resolve();
      };
      const timer =
        mode === 'auto'
          ? null
          : setTimeout(() => {
              this.openWaiters.delete(waiter);
              reject(new IndexSshBridgeUnavailableError());
            }, manualOpenTimeoutMs);

      this.openWaiters.add(waiter);
    });
  }

  sendWhenOpen(message: unknown) {
    void this.whenOpen('manual').then(
      () => this.socket.send(message),
      () => {},
    );
  }

  notifyOpen() {
    this.openWaiters.forEach(resolve => resolve());
    this.openWaiters.clear();
  }
}
