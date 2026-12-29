export const takeCmComTextReplacementUnusedNamedGroups = (
  replaceTo: string,
  namedGroups: Map<string, number>,
): string[] => {
  if (!namedGroups.size) return [];
  const usedGroupis = new Set<number>();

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
      usedGroupis.add(Number(replaceTo.slice(i + 1, end)));
      i = end - 1;
      continue;
    }

    if (next === '<') {
      const closeIndex = replaceTo.indexOf('>', i + 2);
      if (closeIndex >= 0) {
        const groupi = namedGroups.get(replaceTo.slice(i + 2, closeIndex));
        if (groupi !== undefined) usedGroupis.add(groupi);
        i = closeIndex;
      }
    }
  }

  return [...namedGroups]
    .filter(([, groupi]) => !usedGroupis.has(groupi))
    .map(([name]) => name)
    .sort();
};
