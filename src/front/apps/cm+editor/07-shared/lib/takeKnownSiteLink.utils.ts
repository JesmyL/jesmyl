import { makeRegExp } from 'regexpert';
import { CmMp3Rule } from 'shared/api';

const takeOrigin = (link: string) => {
  try {
    return new URL(link).origin;
  } catch {
    return '';
  }
};

export const takeKnownSiteLink = (text: string, rules: CmMp3Rule[] | und): string | null => {
  if (!rules?.length) return null;

  const origins = rules.map(rule => takeOrigin(rule.url));

  return (
    text.match(makeRegExp('/https?:\\/\\/[^\\s]+/gi'))?.find(link => {
      const origin = takeOrigin(link);
      return origin !== '' && origins.includes(origin);
    }) ?? null
  );
};
