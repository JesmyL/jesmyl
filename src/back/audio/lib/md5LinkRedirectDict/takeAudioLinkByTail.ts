import { HttpLink, HttpNumLeadLink } from 'shared/api';
import { takeAudioLinkRowByTail } from './takeAudioLinkRowByTail';

/** Ссылка по ключу таблицы; `nil`, если такого ключа нет. */
export const takeAudioLinkByTail = async (requestedKey: string): Promise<HttpLink | HttpNumLeadLink | nil> => {
  const row = await takeAudioLinkRowByTail(requestedKey);

  return row?.link || null;
};
