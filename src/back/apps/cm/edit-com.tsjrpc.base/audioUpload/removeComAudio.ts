import { takeAudioFilePath } from 'back/audio/lib/takeAudioFileDuration';
import { takeAudioLinkRowByTail } from 'back/audio/lib/md5LinkRedirectDict';
import { audioLinkDB } from 'back/drizzle.schema';
import { dbDelete } from 'back/drizzle/drizzle.db';
import { backLocaleError } from 'back/locales/back';
import { eq } from 'drizzle-orm';
import fs from 'node:fs';
import { CmAudioTail, CmComWid } from 'shared/api';
import { Bool } from 'shared/enums';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { emptyFunc } from 'shared/utils';
import { modifyCom } from '../lib/modifiers';

export const removeComAudio = modifyCom<{ comw: CmComWid; tail: CmAudioTail }>(
  AccessRightRule.CmComAudio,
  async (com, { tail }) => {
    const prev = com.al ?? [];
    if (prev.includes(tail)) com.al = prev.filter(pLink => pLink !== tail);

    const row = await takeAudioLinkRowByTail(tail);
    if (row?.local === Bool.True) {
      await dbDelete(audioLinkDB, eq(audioLinkDB.key, row.key));
      const filePath = takeAudioFilePath(row.md5);
      if (filePath) await fs.promises.unlink(filePath).catch(emptyFunc);
    }

    return {
      description: backLocaleError(BackLocaleKey.CmComAudioLinkRemoved),
      was: prev,
      new: com.al,
    };
  },
);
