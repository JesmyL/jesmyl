import { copyRegExpCharClass } from './copyRegExpCharClass';

export const replaceCmComTextReplacementNamedBackrefsToNumeric = (
  pattern: string,
  namedGroups: Map<string, number>,
): string => {
  if (!namedGroups.size) return pattern;
  let result = '';

  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i];
    if (char === '[') {
      const copied = copyRegExpCharClass(pattern, i);
      result += copied.text;
      i = copied.endIndex;
      continue;
    }
    if (char !== '\\') {
      result += char;
      continue;
    }

    const next = pattern[i + 1];
    if (next === '\\' || next === undefined) {
      result += char + (next ?? '');
      i++;
      continue;
    }
    if (next === 'k' && pattern[i + 2] === '<') {
      const closeIndex = pattern.indexOf('>', i + 3);
      if (closeIndex >= 0) {
        const groupi = namedGroups.get(pattern.slice(i + 3, closeIndex));
        if (groupi !== undefined) {
          result += `\\${groupi}`;
          i = closeIndex;
          continue;
        }
      }
    }
    result += char + next;
    i++;
  }

  return result;
};
