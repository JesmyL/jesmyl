export const replaceCmComTextReplacementNumericToNamed = (text: string, namedGroups: Map<string, number>): string => {
  if (!namedGroups.size) return text;
  const nameByGroupi = new Map<number, string>();
  namedGroups.forEach((groupi, name) => {
    if (!nameByGroupi.has(groupi)) nameByGroupi.set(groupi, name);
  });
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

    if (next !== undefined && next >= '0' && next <= '9') {
      let digits = '';
      let j = i + 1;
      while (j < text.length && text[j] >= '0' && text[j] <= '9') digits += text[j++];
      const name = nameByGroupi.get(Number(digits));
      result += name ? `$<${name}>` : `$${digits}`;
      i = j - 1;
      continue;
    }

    result += char;
  }

  return result;
};
