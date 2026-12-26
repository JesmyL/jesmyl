import { HttpLink } from 'shared/api';
import { makeCmComHttpLinkFromNumLead } from '../../../apps/cm/complect/com-http-links';
import { takeAudioLinkByTail } from './takeAudioLinkByTail';

/** Доверенная http(s)-ссылка из значения; `nil` для прочих протоколов (`file:`, `javascript:` и т.п.) и невалидных URL. */
const parseRawHttpLink = (value: string): HttpLink | nil => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:' ? (value as HttpLink) : null;
  } catch (_error) {
    return null;
  }
};

/** Мягкое percent-декодирование: некорректные последовательности оставляют значение как есть. */
const decodePercentValue = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch (_error) {
    return value;
  }
};

/** Куда редиректить запрос аудио: ссылка по точному ключу таблицы; `nil` — ключ неизвестен. */
export const takeCmComHttpLinkFromAudioRequest = async (requested: string): Promise<HttpLink | nil> => {
  const link = await takeAudioLinkByTail(requested);

  return link ? makeCmComHttpLinkFromNumLead(link) : null;
};

/**
 * http(s)-ссылка аудио: сырое значение (в том числе с query) либо его percent-декодированный вариант,
 * иначе поиск по ключу таблицы аудио-ссылок.
 */
export const takeAudioHttpLink = async (requestedValue: string): Promise<HttpLink | nil> =>
  parseRawHttpLink(requestedValue) ??
  parseRawHttpLink(decodePercentValue(requestedValue)) ??
  takeCmComHttpLinkFromAudioRequest(requestedValue);
