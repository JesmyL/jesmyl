export const replaceCmComTextReplacementNamedToNumeric = (text: string, namedGroups: Map<string, number>): string => {
  if (!namedGroups.size) return text;
  let result = '';

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char !== '$') {
      result += char;
      continue;
    }

    const next = text[i + 1];
    if (next === '$') {
      result += '$$';
      i++;
      continue;
    }

    if (next === '<') {
      const closeIndex = text.indexOf('>', i + 2);
      if (closeIndex >= 0) {
        const groupi = namedGroups.get(text.slice(i + 2, closeIndex));
        result += groupi !== undefined ? `$${groupi}` : text.slice(i, closeIndex + 1);
        i = closeIndex;
        continue;
      }
    }

    result += char;
  }

  return result;
};
