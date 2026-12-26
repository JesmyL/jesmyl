import { backLocaleError } from 'back/locales/back';
import { eq } from 'drizzle-orm';
import { CmAudioSrc, CmAudioTail, parseCmAudioTail } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { makeCmComNumLeadLinkFromHttp } from '../../../apps/cm/complect/com-http-links';
import { audioLinkDB } from '../../../drizzle.schema';
import { db } from '../../../drizzle/drizzle.db';
import { resolveDownloadedAudioLink } from './resolveDownloadedAudioLink';

/** Ключ таблицы для добавляемой ссылки: уже готовый ключ берётся как есть, иначе ссылка скачивается и разрешается. */
export const takeCmAudioKeyFromLink = async (link: CmAudioSrc, title?: string): Promise<CmAudioTail> => {
  const tail = parseCmAudioTail(link);

  if (tail) {
    const [knownRow] = await db
      .select({ key: audioLinkDB.key })
      .from(audioLinkDB)
      .where(eq(audioLinkDB.key, tail))
      .limit(1);

    if (knownRow) return tail;

    throw backLocaleError(BackLocaleKey.AudioLinkKeyMissing, { l: link });
  }

  return (await resolveDownloadedAudioLink(makeCmComNumLeadLinkFromHttp(link), title)).key;
};
