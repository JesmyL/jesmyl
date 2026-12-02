export type BridgeConnectParams = {
  host: string;
  port: number;
  login: string;
  password: string;
};

export type BridgeClientMessage =
  | { kind: 'connect'; params: BridgeConnectParams; expectedFingerprint?: string; nonce?: string }
  | { kind: 'write'; id: number; data: string }
  | { kind: 'disconnect'; id: number };

export type BridgeServerMessage =
  | { kind: 'connected'; id: number; fingerprint: string; nonce?: string }
  | { kind: 'output'; id: number; chunk: string }
  | { kind: 'closed'; id: number; reason: string }
  | { kind: 'error'; message: string; nonce?: string };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const isConnectParams = (value: unknown): value is BridgeConnectParams =>
  isObject(value) &&
  typeof value.host === 'string' &&
  typeof value.port === 'number' &&
  typeof value.login === 'string' &&
  typeof value.password === 'string';

export const parseBridgeClientMessage = (value: unknown): BridgeClientMessage | nil => {
  if (!isObject(value)) return null;

  if (value.kind === 'connect') {
    if (!isConnectParams(value.params)) return null;

    return {
      kind: 'connect',
      params: value.params,
      ...(typeof value.expectedFingerprint === 'string' ? { expectedFingerprint: value.expectedFingerprint } : {}),
      ...(typeof value.nonce === 'string' ? { nonce: value.nonce } : {}),
    };
  }

  if (value.kind === 'write') {
    if (typeof value.id !== 'number' || typeof value.data !== 'string') return null;

    return { kind: 'write', id: value.id, data: value.data };
  }

  if (value.kind === 'disconnect') {
    if (typeof value.id !== 'number') return null;

    return { kind: 'disconnect', id: value.id };
  }

  return null;
};

export const stringifyBridgeMessage = (message: BridgeServerMessage) => JSON.stringify(message);
