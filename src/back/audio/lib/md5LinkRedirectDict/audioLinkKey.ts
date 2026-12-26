import { backLocaleError } from 'back/locales/back';
import { CmAudioTail, parseCmAudioTail } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { audioLinkDB } from '../../../drizzle.schema';
import { db } from '../../../drizzle/drizzle.db';
import { AudioLinkKeyRow } from '../md5LinkRedirectDict.model';

/**
 * Ключ аудио-ссылки: для известного md5 берётся уже выданный ключ, новый md5 получает самый короткий
 * свободный хвост (3 символа, при совпадении — 4, 5, …). Ключи append-only, повторный вызов идемпотентен.
 */
export const takeAudioLinkKey = (md5: string, rows: readonly AudioLinkKeyRow[]): CmAudioTail => {
  const knownKey = rows.find(row => row.md5 === md5)?.key;
  if (knownKey) return knownKey;

  const usedKeys = new Set<string>(rows.map(row => row.key));

  let tailLength = 3;
  while (usedKeys.has(md5.slice(-tailLength))) tailLength++;
  if (tailLength > md5.length) throw backLocaleError(BackLocaleKey.Md5KeyUniqueFailed, { m: md5 });

  const key = parseCmAudioTail(md5.slice(-tailLength));
  if (!key) throw backLocaleError(BackLocaleKey.Md5Incorrect, { m: md5 });

  return key;
};

export const selectAudioLinksKeys = () => db.select({ key: audioLinkDB.key, md5: audioLinkDB.md5 }).from(audioLinkDB);
