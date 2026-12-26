import { CmAudioTail, hostConfig } from 'shared/api';
import { Bool } from 'shared/enums';
import { makeCmComHttpLinkFromNumLead } from '../../../apps/cm/complect/com-http-links';
import { takeAudioLinkRowByTail } from './takeAudioLinkRowByTail';

/** Хост аудио-ссылки по ключу таблицы; `nil`, если такого ключа нет. */
export const takeAudioLinkHostByTail = async (tail: CmAudioTail): Promise<{ host: string | nil; isLocal: Bool }> => {
  const row = await takeAudioLinkRowByTail(tail);
  if (!row) return { host: null, isLocal: Bool.False };
  if (row.local === Bool.True) return { host: hostConfig.host, isLocal: Bool.True };
  if (!row.link) return { host: null, isLocal: Bool.False };

  return { host: makeCmComHttpLinkFromNumLead(row.link).split('/')[2], isLocal: Bool.False };
};
