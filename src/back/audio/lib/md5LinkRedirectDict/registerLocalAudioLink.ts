import { backLocaleError } from 'back/locales/back';
import { eq } from 'drizzle-orm';
import fs from 'node:fs';
import { Bool } from 'shared/enums';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { emptyFunc } from 'shared/utils';
import { audioLinkDB } from '../../../drizzle.schema';
import { db, dbUpdate, dbUpsert } from '../../../drizzle/drizzle.db';
import { AudioLinkRow } from '../md5LinkRedirectDict.model';
import { takeAudioFileDuration, takeAudioFilePath } from '../takeAudioFileDuration';
import { audioMd5Reg } from './audioMd5Reg';
import { selectAudioLinksKeys, takeAudioLinkKey } from './audioLinkKey';

export const registerLocalAudioLink = async (md5: string): Promise<AudioLinkRow> => {
  if (!audioMd5Reg.test(md5)) throw backLocaleError(BackLocaleKey.Md5Incorrect, { m: md5 });

  const duration = await takeAudioFileDuration(md5);
  if (duration == null) {
    const filePath = takeAudioFilePath(md5);
    if (filePath) await fs.promises.unlink(filePath).catch(emptyFunc);
    throw backLocaleError(BackLocaleKey.AudioUploadNotAudio);
  }

  const [knownRow] = await db.select().from(audioLinkDB).where(eq(audioLinkDB.md5, md5)).limit(1);
  if (knownRow) {
    await dbUpdate(audioLinkDB, { local: Bool.True }, eq(audioLinkDB.key, knownRow.key));
    return { ...knownRow, local: Bool.True };
  }

  const key = takeAudioLinkKey(md5, await selectAudioLinksKeys());
  const row: AudioLinkRow = { key, md5, link: '', local: Bool.True, duration };
  await dbUpsert(audioLinkDB, row, ['key']);
  return row;
};
