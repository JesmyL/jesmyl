import { copyRegExpCharClass } from './copyRegExpCharClass';

export const replaceCmComTextReplacementNumericBackrefsToNamed = (
  pattern: string,
  namedGroups: Map<string, number>,
): string => {
  if (!namedGroups.size) return pattern;
  const nameByGroupi = new Map<number, string>();
  namedGroups.forEach((groupi, name) => {
    if (!nameByGroupi.has(groupi)) nameByGroupi.set(groupi, name);
  });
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
    if (next === undefined) {
      result += char;
      continue;
    }
    if (next === '\\') {
      result += char + next;
      i++;
      continue;
    }
    if (next >= '1' && next <= '9') {
      let digits = next;
      let end = i + 2;
      while (end < pattern.length && pattern[end] >= '0' && pattern[end] <= '9') digits += pattern[end++];
      const name = nameByGroupi.get(Number(digits));
      result += name ? `\\k<${name}>` : `\\${digits}`;
      i = end - 1;
      continue;
    }
    result += char + next;
    i++;
  }
  return result;
};
