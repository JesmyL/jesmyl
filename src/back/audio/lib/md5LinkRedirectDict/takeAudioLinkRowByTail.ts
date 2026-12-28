import { eq } from 'drizzle-orm';
import { parseCmAudioTail } from 'shared/api';
import { audioLinkDB } from '../../../drizzle.schema';
import { db } from '../../../drizzle/drizzle.db';
import { AudioLinkRow } from '../md5LinkRedirectDict.model';

export const takeAudioLinkRowByTail = async (requestedKey: string): Promise<AudioLinkRow | nil> => {
  const tail = parseCmAudioTail(requestedKey);
  if (!tail) return null;

  const [knownRow] = await db.select().from(audioLinkDB).where(eq(audioLinkDB.key, tail)).limit(1);

  return knownRow ?? null;
};
