import { comDB } from 'back/drizzle.schema';
import { db, dbUpdate } from 'back/drizzle/drizzle.db';
import { eq, isNotNull } from 'drizzle-orm';
import { CmComAudioMarkPlaceholderTrack, CmComAudioMarkPlaceholders } from 'shared/api';
import { CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { checkIsArray, checkIsNumber, checkIsString } from 'shared/utils/checkIs';
import { makeCmAudioMarkPlaceholderTrack } from 'shared/utils/cm/com/makeCmAudioMarkPlaceholderTrack.utils';
import { takeCmAudioMarkPlaceholderKey } from 'shared/utils/cm/com/takeCmAudioMarkPlaceholderKey.utils';
import { takeCmAudioMarkPlaceholderTrackCounts } from 'shared/utils/cm/com/takeCmAudioMarkPlaceholderTrackCounts.utils';
import { forEachObjectEntries, objectLength } from 'shared/utils/object.utils';
import { migrateLegacyAmpSelector } from './migrateComAudioMarkPlaceholders.utils';

const migrateAmpTrack = (track: CmComAudioMarkPlaceholderTrack | nil): CmComAudioMarkPlaceholderTrack | nil => {
  if (!track || !checkIsArray(track)) return track;
  if (track.length && track.every(checkIsString)) {
    const sorted = [...track].sort();
    return sorted.every((key, index) => key === track[index]) ? track : sorted;
  }
  const keys = (track as unknown[]).flatMap(item => {
    if (checkIsString(item)) return [item];
    if (checkIsArray(item) && item.length && item.every(checkIsNumber))
      return [takeCmAudioMarkPlaceholderKey(migrateLegacyAmpSelector(item as CmBroadcastMonolineSlideSelectorId))];
    return [];
  });
  return makeCmAudioMarkPlaceholderTrack(takeCmAudioMarkPlaceholderTrackCounts(keys));
};

// Временный скрипт миграции: запускается сразу при старте backend, можно удалить после того, как все данные мигрированы.
export const migrateComAudioMarkPlaceholders = async () => {
  const rows = await db.select({ w: comDB.w, amp: comDB.amp }).from(comDB).where(isNotNull(comDB.amp));
  for (const { w, amp } of rows) {
    if (!amp) continue;
    const next: CmComAudioMarkPlaceholders = { ...amp };
    let isChanged = false;
    forEachObjectEntries(amp, (src, track) => {
      const migrated = migrateAmpTrack(track);
      if (migrated !== track) isChanged = true;
      if (migrated) next[src] = migrated;
      else delete next[src];
    });
    if (isChanged) await dbUpdate(comDB, { amp: objectLength(next) ? next : null }, eq(comDB.w, w));
  }
};
