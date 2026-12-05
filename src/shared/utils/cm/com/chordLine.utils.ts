import { correctBemoleChordRegsLazy } from 'shared/utils/cm/com/const';

const chordBracketPairs: Record<string, string> = { '(': ')', '[': ']', '{': '}' };

export const unwrapChordBrackets = (chord: string) => {
  let unwrapped = chord;

  for (;;) {
    const open = unwrapped[0];
    if (!open || unwrapped.length < 2 || chordBracketPairs[open] !== unwrapped.at(-1)) return unwrapped;
    unwrapped = unwrapped.slice(1, -1);
  }
};

export const checkIsChordLine = (line: string) =>
  line.split(' ').every(token => correctBemoleChordRegsLazy().regExp.test(unwrapChordBrackets(token)));
