import { copyRegExpCharClass } from './copyRegExpCharClass';
import { CmComTextReplacementNamedPattern } from './model';
import { replaceCmComTextReplacementNamedBackrefsToNumeric } from './replaceNamedBackrefsToNumeric';

export const parseCmComTextReplacementNamedPattern = (displayPattern: string): CmComTextReplacementNamedPattern => {
  const namedGroups = new Map<string, number>();
  let pattern = '';
  let groupCount = 0;

  for (let i = 0; i < displayPattern.length; i++) {
    const char = displayPattern[i];
    if (char === '\\') {
      pattern += char + (displayPattern[i + 1] ?? '');
      i++;
      continue;
    }
    if (char === '[') {
      const copied = copyRegExpCharClass(displayPattern, i);
      pattern += copied.text;
      i = copied.endIndex;
      continue;
    }
    if (char === '(') {
      if (displayPattern[i + 1] !== '?') {
        groupCount++;
        pattern += char;
        continue;
      }
      if (displayPattern[i + 2] === '<' && displayPattern[i + 3] !== '=' && displayPattern[i + 3] !== '!') {
        const closeIndex = displayPattern.indexOf('>', i + 3);
        if (closeIndex >= 0) {
          const name = displayPattern.slice(i + 3, closeIndex);
          groupCount++;
          if (!namedGroups.has(name)) namedGroups.set(name, groupCount);
          pattern += '(';
          i = closeIndex;
          continue;
        }
      }
    }
    pattern += char;
  }

  return {
    pattern: replaceCmComTextReplacementNamedBackrefsToNumeric(pattern, namedGroups),
    namedGroups,
  };
};
