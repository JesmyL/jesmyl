export const countCmComTextReplacementCapturingGroups = (pattern: string) => {
  let count = 0;

  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i];

    if (char === '\\') {
      i++;
      continue;
    }

    if (char === '[') {
      i++;
      while (i < pattern.length && pattern[i] !== ']') {
        if (pattern[i] === '\\') i++;
        i++;
      }
      continue;
    }

    if (char !== '(') continue;

    if (pattern[i + 1] === '?') {
      const next = pattern[i + 2];
      if (next === ':' || next === '=' || next === '!') continue;
      if (next === '<' && (pattern[i + 3] === '=' || pattern[i + 3] === '!')) continue;
    }

    count++;
  }

  return count;
};
