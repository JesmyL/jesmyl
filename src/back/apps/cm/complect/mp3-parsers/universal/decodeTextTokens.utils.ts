import { makeRegExp } from 'regexpert';

const minEncodedTokenLength = 8;
const minHexTokenLength = 12;

const decodePercentToken = (token: string) => {
  if (!token.includes('%')) return null;

  try {
    const decoded = decodeURIComponent(token);
    return decoded === token ? null : decoded;
  } catch {
    return null;
  }
};

const decodeHexToken = (token: string) => {
  if (token.length < minHexTokenLength || token.length % 2 !== 0) return null;
  if (!makeRegExp('/^[0-9a-fA-F]+$/').test(token)) return null;

  return Buffer.from(token, 'hex').toString('utf8');
};

const decodeBase64Token = (token: string) => {
  if (token.length < minEncodedTokenLength || token.length % 4 === 1) return null;
  if (!makeRegExp('/^[A-Za-z0-9+\\/]+={0,2}$/').test(token)) return null;

  return Buffer.from(token, 'base64').toString('utf8');
};

export const decodeTextTokens = (text: string): string[] => {
  const decoded = new Set<string>();

  text.match(makeRegExp('/[A-Za-z0-9+\\/=%._-]+/g'))?.forEach(token => {
    [decodePercentToken(token), decodeHexToken(token), decodeBase64Token(token)].forEach(value => {
      if (value && value !== token) decoded.add(value);
    });
  });

  return Array.from(decoded);
};
