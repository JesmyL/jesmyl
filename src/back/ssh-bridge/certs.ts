import fs from 'fs';
import { createSecureContext } from 'tls';
import { makeCertBotFilePath } from 'back/utils';

export type BridgeTlsSnapshot = { key: string; cert: string };

/** Перечитывает сертификат при каждом вызове, чтобы продление certbot подхватывалось без перезапуска. */
export const takeBridgeTlsSnapshot = (): BridgeTlsSnapshot | nil => {
  try {
    return {
      key: fs.readFileSync(makeCertBotFilePath('privkey'), 'utf8'),
      cert: fs.readFileSync(makeCertBotFilePath('fullchain'), 'utf8'),
    };
  } catch {
    return null;
  }
};

export const makeBridgeSecureContext = (snapshot: BridgeTlsSnapshot) => createSecureContext(snapshot);
