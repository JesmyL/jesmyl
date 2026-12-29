export const isAcceptedCmComTextReplacementPlaceholder = (
  token: string,
  groupCount: number | null,
  namedGroups: Map<string, number>,
): boolean => {
  if (token === '$&' || token === '$`' || token === "$'") return true;
  if (token.startsWith('\\k<')) {
    const groupi = namedGroups.get(token.slice(3, -1));

    return groupi !== undefined && (groupCount === null || groupi <= groupCount);
  }
  if (token[1] === '<') {
    if (groupCount === null) return false;
    const groupi = namedGroups.get(token.slice(2, -1));

    return groupi !== undefined && groupi <= groupCount;
  }

  const groupi = Number(token.slice(1));

  return groupCount !== null && Number.isInteger(groupi) && groupi >= 1 && groupi <= groupCount;
};
