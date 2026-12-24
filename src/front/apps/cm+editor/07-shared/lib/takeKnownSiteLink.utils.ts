import { makeRegExp } from 'regexpert';
import { CmOrigin } from 'shared/model/cm/mp3.model';

const parseOrigin = (link: string) => {
  try {
    return new URL(link).origin;
  } catch {
    return '';
  }
};

export const takeKnownSiteLink = (text: string, origins: readonly CmOrigin[]): string | null => {
  return (
    text.match(makeRegExp('/https?:\\/\\/[^\\s]+/gi'))?.find(link => {
      const origin = parseOrigin(link);
      return origin !== '' && origins.some(knownOrigin => knownOrigin === origin);
    }) ?? null
  );
};
