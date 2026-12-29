import { copyRegExpCharClass } from './copyRegExpCharClass';

export const takeCmComTextReplacementNamedBackrefsError = (
  pattern: string,
  namedGroups: Map<string, number>,
): string | null => {
  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i];
    if (char === '[') {
      i = copyRegExpCharClass(pattern, i).endIndex;
      continue;
    }
    if (char !== '\\') continue;
    const next = pattern[i + 1];
    if (next === '\\' || next === undefined) {
      i++;
      continue;
    }
    if (next === 'k' && pattern[i + 2] === '<') {
      const closeIndex = pattern.indexOf('>', i + 3);
      if (closeIndex >= 0) {
        if (!namedGroups.has(pattern.slice(i + 3, closeIndex))) return `\\k<${pattern.slice(i + 3, closeIndex)}>`;
        i = closeIndex;
        continue;
      }
    }
    i++;
  }

  return null;
};
