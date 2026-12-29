import { copyRegExpCharClass } from './copyRegExpCharClass';
import { replaceCmComTextReplacementNumericBackrefsToNamed } from './replaceNumericBackrefsToNamed';

export const insertCmComTextReplacementNamedGroups = (pattern: string, namedGroups: Map<string, number>): string => {
  if (!namedGroups.size) return pattern;
  const nameByGroupi = new Map<number, string>();
  namedGroups.forEach((groupi, name) => {
    if (!nameByGroupi.has(groupi)) nameByGroupi.set(groupi, name);
  });
  let result = '';
  let groupCount = 0;

  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i];
    if (char === '\\') {
      result += char + (pattern[i + 1] ?? '');
      i++;
      continue;
    }
    if (char === '[') {
      const copied = copyRegExpCharClass(pattern, i);
      result += copied.text;
      i = copied.endIndex;
      continue;
    }
    if (char === '(' && pattern[i + 1] !== '?') {
      groupCount++;
      const name = nameByGroupi.get(groupCount);
      result += name ? `(?<${name}>` : char;
      continue;
    }
    if (char === '(' && pattern[i + 2] === '<' && pattern[i + 3] !== '=' && pattern[i + 3] !== '!') {
      groupCount++;
    }
    result += char;
  }

  return replaceCmComTextReplacementNumericBackrefsToNamed(result, namedGroups);
};
