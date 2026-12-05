import { makeRegExp } from 'regexpert';
import { enRuLetterVisualEquivalentLazy } from 'shared/const/letter-eqs';
import { checkIsChordLine } from 'shared/utils/cm/com/chordLine.utils';

const normalizeLine = (line: string) => line.replace(makeRegExp('/\\s+/g'), ' ').trim();

const takeTextLineAboveChords = (block: string): string | null => {
  let hasChordAbove = false;

  for (const line of block.split('\n')) {
    const freeLine = normalizeLine(line);
    if (!freeLine) continue;

    if (checkIsChordLine(freeLine)) {
      hasChordAbove = true;
      continue;
    }

    if (hasChordAbove) return freeLine;
  }

  return null;
};

export const takeComNameFromText = (source: string): string | null => {
  const blocks = source.split(makeRegExp('/\\n+\\s*\\n+/'));

  for (const block of blocks) {
    const name = takeTextLineAboveChords(block);
    if (name) return enRuLetterVisualEquivalentLazy().repl(name);
  }

  const firstTextLine = blocks
    .flatMap(block => block.split('\n'))
    .map(normalizeLine)
    .find(line => line !== '' && !checkIsChordLine(line));

  return firstTextLine ? enRuLetterVisualEquivalentLazy().repl(firstTextLine) : null;
};
