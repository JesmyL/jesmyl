import { CmComTextReplacementHelpLineSegment } from './model';

export const parseCmComTextReplacementHelpLine = (line: string): CmComTextReplacementHelpLineSegment[] => {
  const segments: CmComTextReplacementHelpLineSegment[] = [];
  let index = 0;

  while (index < line.length) {
    const openIndex = line.indexOf('{{', index);
    if (openIndex < 0) {
      segments.push({ text: line.slice(index), isLiteral: false });
      break;
    }
    if (openIndex > index) segments.push({ text: line.slice(index, openIndex), isLiteral: false });
    let depth = 0;
    let closeIndex = -1;
    for (let i = openIndex + 2; i < line.length; i++) {
      const char = line[i];
      if (char === '{') depth++;
      else if (char === '}') {
        if (depth > 0) depth--;
        else if (line[i + 1] === '}') {
          closeIndex = i;
          break;
        }
      }
    }
    if (closeIndex < 0) {
      const tail = line.slice(openIndex);
      const last = segments[segments.length - 1];
      if (last && !last.isLiteral) last.text += tail;
      else segments.push({ text: tail, isLiteral: false });
      break;
    }
    segments.push({ text: line.slice(openIndex + 2, closeIndex), isLiteral: true });
    index = closeIndex + 2;
  }

  return segments;
};
