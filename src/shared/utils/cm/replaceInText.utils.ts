import { makeRegExp } from 'regexpert';
import { CmComBracketLevelHolder } from 'shared/api';
import { displayableTextBlockCharsStr, openAndClosedQuotes } from './com/const';

export const removedCharsStr = `[^${displayableTextBlockCharsStr}\\[\\]]`;

export const removedCharsReg = makeRegExp(`/${removedCharsStr}/gi`);
const keptCharReg = makeRegExp(`/^[${displayableTextBlockCharsStr}\\[\\]]$/i`);

const takePreCleanedChar = (text: string, index: number) => {
  for (let i = index - 1; i >= 0; i--) if (keptCharReg.test(text[i])) return text[i];
};

export const advanceQuotes = (levelHolder: CmComBracketLevelHolder, fullText: string, index: number, all: string) => {
  const quotes = all.replace(removedCharsReg, '');
  const pre = takePreCleanedChar(fullText, index);
  const isOpen = !pre || pre === ' ' || pre === '\n';
  const brLevel = levelHolder.level - (isOpen ? 0 : 1);

  levelHolder.level -= (isOpen ? -1 : 1) * quotes.length;

  return quotes
    .split('')
    .map((_, bri) => openAndClosedQuotes[brLevel - (isOpen ? -bri : bri)]?.[isOpen ? 0 : 1] ?? '`')
    .join('');
};
