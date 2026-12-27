import { makeRegExp } from 'regexpert';
import { isAudioFilePath } from 'shared/utils/cm/isAudioFilePath.utils';

const parseAbsoluteHttpUrl = (raw: string) => {
  try {
    const url = new URL(raw);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
};

export const takeAudioUrl = (raw: string) => {
  const url = parseAbsoluteHttpUrl(raw);
  return url && isAudioFilePath(url.pathname) ? url : null;
};

export const resolveRelativeAudioLink = (raw: string, origin: string): string | null => {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('//') || makeRegExp('/\\s/').test(trimmed)) return null;
  if (makeRegExp('/^[a-z][a-z0-9+.-]*:/i').test(trimmed)) return null;
  if (makeRegExp('/[=:]/').test(trimmed.split('?')[0].split('#')[0])) return null;

  try {
    const resolved = new URL(trimmed, origin);
    if (!isAudioFilePath(resolved.pathname)) return null;

    return new URL(`${resolved.pathname}${resolved.search}`, origin).toString();
  } catch {
    return null;
  }
};
