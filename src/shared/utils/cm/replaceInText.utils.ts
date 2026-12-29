import { escapeRegExpSymbols, makeRegExp } from 'regexpert';
import { CmComBracketLevelHolder } from 'shared/api';
import { displayableTextBlockCharsStr, openAndClosedQuotes } from './com/const';

export const removedCharsReg = makeRegExp(`/[^${displayableTextBlockCharsStr}\\[\\]]/gi`);
const keptCharReg = makeRegExp(`/^[${displayableTextBlockCharsStr}\\[\\]]$/i`);

const takePreCleanedChar = (text: string, index: number) => {
  for (let i = index - 1; i >= 0; i--) if (keptCharReg.test(text[i])) return text[i];
};

export const advanceQuotes = (
  levelHolder: CmComBracketLevelHolder,
  fullText: string,
  index: number,
  all: string,
  removedReg = removedCharsReg,
) => {
  const quotes = all.replace(removedReg, '');
  const pre = takePreCleanedChar(fullText, index);
  const isOpen = !pre || pre === ' ' || pre === '\n';
  const brLevel = levelHolder.level - (isOpen ? 0 : 1);

  levelHolder.level -= (isOpen ? -1 : 1) * quotes.length;

  return quotes
    .split('')
    .map((_, bri) => openAndClosedQuotes[brLevel - (isOpen ? -bri : bri)]?.[isOpen ? 0 : 1] ?? '`')
    .join('');
};

export const makeReplaceInTextParts = (extraDisplayableChars: string) => {
  const displayable = `${displayableTextBlockCharsStr}${escapeRegExpSymbols(extraDisplayableChars).replace(/-/g, '\\-')}`;
  const removed = `[^${displayable}\\[\\]]`;
  const removedStar = `${removed}*`;
  const dashRun = `-+(?:${removed}+-+)*`;

  return {
    removedReg: makeRegExp(`/${removed}/gi`),
    reg: makeRegExp(
      `/(\\(${removedStar} ${removedStar}["']${removedStar}\\)|\\(${removedStar}["']${removedStar} ${removedStar}\\))|((?:^|\\n)${removedStar}${dashRun}${removedStar} ?)|(${removedStar} ?${dashRun}${removedStar}(?:\\n|$))|((?=\\S)${dashRun}${removedStar}\\s)|(${removed}+)|("+(?:${removed}+"+)*)/gim`,
    ),
  };
};

export const takeReplaceInTextExtraChars = (replacedText: string, rawText: string) => {
  const rawChars = new Set(rawText);
  return [...new Set(replacedText)].filter(char => !rawChars.has(char)).join('');
};
