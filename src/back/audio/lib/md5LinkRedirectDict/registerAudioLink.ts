import { backLocaleError } from 'back/locales/back';
import { eq } from 'drizzle-orm';
import { HttpNumLeadLink } from 'shared/api';
import { Bool } from 'shared/enums';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { audioLinkDB } from '../../../drizzle.schema';
import { db, dbUpsert } from '../../../drizzle/drizzle.db';
import { AudioLinkRow } from '../md5LinkRedirectDict.model';
import { takeAudioFileDuration } from '../takeAudioFileDuration';
import { audioMd5Reg } from './audioMd5Reg';
import { selectAudioLinksKeys, takeAudioLinkKey } from './audioLinkKey';

export const registerAudioLink = async (md5: string, link: HttpNumLeadLink): Promise<AudioLinkRow> => {
  if (!audioMd5Reg.test(md5)) throw backLocaleError(BackLocaleKey.Md5Incorrect, { m: md5 });

  const [knownRow] = await db.select().from(audioLinkDB).where(eq(audioLinkDB.md5, md5)).limit(1);
  if (knownRow?.local === Bool.True) return knownRow;

  const key = takeAudioLinkKey(md5, await selectAudioLinksKeys());
  const duration = await takeAudioFileDuration(md5);
  await dbUpsert(audioLinkDB, { key, md5, link, duration }, ['key']);

  return { key, md5, link, duration };
};
