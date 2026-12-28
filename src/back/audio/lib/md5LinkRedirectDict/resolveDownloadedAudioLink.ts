import { backLocaleError } from 'back/locales/back';
import { eq } from 'drizzle-orm';
import { HttpNumLeadLink } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { downloadFileMd5Rename } from 'shared/utils/downloadFileMd5Rename';
import { makeCmComHttpLinkFromNumLead } from '../../../apps/cm/complect/com-http-links';
import { audioLinkDB } from '../../../drizzle.schema';
import { db } from '../../../drizzle/drizzle.db';
import { audioSaveDir } from '../audio.const';
import { AudioLinkRow } from '../md5LinkRedirectDict.model';
import { takeMd5FromFileName } from './audioTail';
import { registerAudioLink } from './registerAudioLink';

export const resolveDownloadedAudioLink = async (
  numLeadLink: HttpNumLeadLink,
  title?: string,
): Promise<AudioLinkRow> => {
  const [knownRow] = await db.select().from(audioLinkDB).where(eq(audioLinkDB.link, numLeadLink)).limit(1);
  if (knownRow) return knownRow;

  let md5FileName: string;

  try {
    md5FileName = await downloadFileMd5Rename(audioSaveDir, makeCmComHttpLinkFromNumLead(numLeadLink), { title });
  } catch (error) {
    throw backLocaleError(BackLocaleKey.AudioDownloadFailed, { l: numLeadLink, e: `${error}` });
  }

  return registerAudioLink(takeMd5FromFileName(md5FileName), numLeadLink);
};
