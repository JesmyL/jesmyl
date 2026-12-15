import { makeRegExp } from 'regexpert';
import { CmComBracketLevelHolder } from 'shared/api';
import { comNbsp } from './com/const';
import { advanceQuotes, removedCharsReg, removedCharsStr } from './replaceInText.utils';

const artifactQuotesStr = `"'`;
const removed = `${removedCharsStr}*`;
const dashRun = `-+(?:${removedCharsStr}+-+)*`;

const replaceInTextReg = makeRegExp(
  `/(\\(${removed} ${removed}[${artifactQuotesStr}]${removed}\\)|\\(${removed}[${artifactQuotesStr}]${removed} ${removed}\\))|((?:^|\\n)${removed}${dashRun}${removed} ?)|(${removed} ?${dashRun}${removed}(?:\\n|$))|((?=\\S)${dashRun}${removed}\\s)|(${removedCharsStr}+)|("+(?:${removedCharsStr}+"+)*)/gim`,
);

export const replaceInText = (levelHolder: CmComBracketLevelHolder, text: string) =>
  text.replace(
    replaceInTextReg,
    (all, artifact, dashStart, dashEndLine, dashMiddle, invalid, quotes, index, fullText) => {
      if (artifact) {
        const quotei = artifact.indexOf('"');

        if (quotei >= 0) advanceQuotes(levelHolder, fullText, index + quotei, '"');

        return '';
      }

      if (quotes) return advanceQuotes(levelHolder, fullText, index, all);
      if (invalid) return '';
      if (dashEndLine) return dashEndLine.endsWith('\n') ? `${comNbsp}—\n` : `${comNbsp}—`;

      const cleanedStart = dashStart?.replace(removedCharsReg, '');

      return !dashMiddle || cleanedStart?.[0] === '\n' || cleanedStart === '-' ? `\n—${comNbsp}` : `${comNbsp}— `;
    },
  );
