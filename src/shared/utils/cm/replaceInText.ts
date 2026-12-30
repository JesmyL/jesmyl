import { makeRegExp } from 'regexpert';
import { CmComBracketLevelHolder } from 'shared/api';
import { comNbsp } from './com/const';
import { advanceQuotes, makeReplaceInTextParts } from './replaceInText.utils';

export const replaceInText = (levelHolder: CmComBracketLevelHolder, text: string, extraDisplayableChars = '') => {
  const { reg, removedReg } = makeReplaceInTextParts(extraDisplayableChars);
  text = text.replace(makeRegExp('/[—–]/g'), '-');

  return text.replace(reg, (all, artifact, dashStart, dashEndLine, dashMiddle, invalid, quotes, index, fullText) => {
    if (artifact) {
      const quotei = artifact.indexOf('"');

      if (quotei >= 0) advanceQuotes(levelHolder, fullText, index + quotei, '"', removedReg);

      return '';
    }

    if (quotes) return advanceQuotes(levelHolder, fullText, index, all, removedReg);
    if (invalid) return '';
    if (dashEndLine) return dashEndLine.endsWith('\n') ? `${comNbsp}—\n` : `${comNbsp}—`;

    const cleanedStart = dashStart?.replace(removedReg, '');

    return !dashMiddle || cleanedStart?.[0] === '\n' || cleanedStart === '-' ? `\n—${comNbsp}` : `${comNbsp}— `;
  });
};
