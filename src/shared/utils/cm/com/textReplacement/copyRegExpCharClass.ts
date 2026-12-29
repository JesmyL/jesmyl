export const copyRegExpCharClass = (pattern: string, startIndex: number): { text: string; endIndex: number } => {
  let text = '[';
  let index = startIndex + 1;
  while (index < pattern.length && pattern[index] !== ']') {
    if (pattern[index] === '\\') {
      text += pattern[index];
      index++;
    }
    text += pattern[index] ?? '';
    index++;
  }
  if (index < pattern.length) text += ']';

  return { text, endIndex: index };
};
