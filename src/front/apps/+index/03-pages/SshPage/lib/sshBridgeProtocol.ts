import { checkIsObject } from 'shared/utils/checkIs';

export type IndexSshBridgeConnectParams = {
  host: string;
  port: number;
  login: string;
  password: string;
};

export type IndexSshBridgeClientMessage =
  | { kind: 'connect'; params: IndexSshBridgeConnectParams; expectedFingerprint?: string; nonce?: string }
  | { kind: 'write'; id: number; data: string }
  | { kind: 'disconnect'; id: number };

export type IndexSshBridgeServerMessage =
  | { kind: 'connected'; id: number; fingerprint: string; nonce?: string }
  | { kind: 'output'; id: number; chunk: string }
  | { kind: 'closed'; id: number; reason: string }
  | { kind: 'error'; message: string; nonce?: string };

const takeNonce = (value: Record<string, unknown>) => (typeof value.nonce === 'string' ? value.nonce : undefined);

export const indexSshParseBridgeServerMessage = (value: unknown): IndexSshBridgeServerMessage | null => {
  if (!checkIsObject(value)) return null;

  if (value.kind === 'connected') {
    if (typeof value.id !== 'number' || typeof value.fingerprint !== 'string') return null;

    return { kind: 'connected', id: value.id, fingerprint: value.fingerprint, nonce: takeNonce(value) };
  }

  if (value.kind === 'output') {
    if (typeof value.id !== 'number' || typeof value.chunk !== 'string') return null;

    return { kind: 'output', id: value.id, chunk: value.chunk };
  }

  if (value.kind === 'closed') {
    if (typeof value.id !== 'number' || typeof value.reason !== 'string') return null;

    return { kind: 'closed', id: value.id, reason: value.reason };
  }

  if (value.kind === 'error') {
    if (typeof value.message !== 'string') return null;

    return { kind: 'error', message: value.message, nonce: takeNonce(value) };
  }

  return null;
};
