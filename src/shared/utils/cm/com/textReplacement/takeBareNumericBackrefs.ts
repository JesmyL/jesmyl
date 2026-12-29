import { copyRegExpCharClass } from './copyRegExpCharClass';
import { CmComTextReplacementBareNamedGroupRef } from './model';

export const takeCmComTextReplacementBareNumericBackrefs = (
  pattern: string,
  namedGroups: Map<string, number>,
): CmComTextReplacementBareNamedGroupRef[] => {
  if (!namedGroups.size) return [];
  const nameByGroupi = new Map<number, string>();
  namedGroups.forEach((groupi, name) => {
    if (!nameByGroupi.has(groupi)) nameByGroupi.set(groupi, name);
  });
  const found = new Map<number, CmComTextReplacementBareNamedGroupRef>();

  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i];
    if (char === '[') {
      i = copyRegExpCharClass(pattern, i).endIndex;
      continue;
    }
    if (char !== '\\') continue;
    const next = pattern[i + 1];
    if (next === undefined) continue;
    if (next === '\\') {
      i++;
      continue;
    }
    if (next >= '1' && next <= '9') {
      let end = i + 2;
      while (end < pattern.length && pattern[end] >= '0' && pattern[end] <= '9') end++;
      const digits = pattern.slice(i + 1, end);
      const number = Number(digits);
      const name = nameByGroupi.get(number);
      if (name !== undefined && !found.has(number)) found.set(number, { ref: `\\${digits}`, name });
      i = end - 1;
      continue;
    }
    i++;
  }

  return [...found.entries()].sort(([a], [b]) => a - b).map(([, item]) => item);
};
