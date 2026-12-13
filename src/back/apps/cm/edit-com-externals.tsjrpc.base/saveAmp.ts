import { comDB } from 'back/drizzle.schema';
import { dbUpdate } from 'back/drizzle/drizzle.db';
import { eq } from 'drizzle-orm';
import { CmComAudioMarkPlaceholders, CmComWid } from 'shared/api';
import { objectLength } from 'shared/utils/object.utils';

export const saveAmp = async (comw: CmComWid, amp: CmComAudioMarkPlaceholders | nil) => {
  const value = objectLength(amp) ? amp : null;

  await dbUpdate(comDB, { amp: value }, eq(comDB.w, comw));

  return { comw, amp: value };
};
