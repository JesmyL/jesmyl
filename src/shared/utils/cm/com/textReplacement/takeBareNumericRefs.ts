import { CmComTextReplacementBareNamedGroupRef } from './model';

export const takeCmComTextReplacementBareNumericRefs = (
  replaceTo: string,
  namedGroups: Map<string, number>,
): CmComTextReplacementBareNamedGroupRef[] => {
  if (!namedGroups.size) return [];
  const nameByGroupi = new Map<number, string>();
  namedGroups.forEach((groupi, name) => {
    if (!nameByGroupi.has(groupi)) nameByGroupi.set(groupi, name);
  });
  const found = new Map<number, CmComTextReplacementBareNamedGroupRef>();

  for (let i = 0; i < replaceTo.length; i++) {
    if (replaceTo[i] !== '$') continue;
    const next = replaceTo[i + 1];
    if (next === '$') {
      i++;
      continue;
    }
    if (next !== undefined && next >= '0' && next <= '9') {
      let end = i + 1;
      while (end < replaceTo.length && replaceTo[end] >= '0' && replaceTo[end] <= '9') end++;
      const digits = replaceTo.slice(i + 1, end);
      const number = Number(digits);
      const name = nameByGroupi.get(number);
      if (name !== undefined && !found.has(number)) found.set(number, { ref: `$${digits}`, name });
      i = end - 1;
      continue;
    }
    if (next === '<') {
      const closeIndex = replaceTo.indexOf('>', i + 2);
      if (closeIndex >= 0) i = closeIndex;
    }
  }

  return [...found.entries()].sort(([a], [b]) => a - b).map(([, item]) => item);
};
