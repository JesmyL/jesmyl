import { makeRegExp } from 'regexpert';
import { CmComBracketLevelHolder, CmComTextSquareBracketsMode } from 'shared/api';
import { defaultTextCase } from 'shared/const/textCase';
import { TextCase } from 'shared/model/common';
import { textToCapitalizeSlavicCase, textToUpperCase } from '../string.utils';
import { itIt } from '../utils';
import { anyQuotesStr, slavicLowerLettersStr } from './com/const';
import { squareBracketsReplacers } from './com/takeTextBlockIncorrects';
import { replaceInText } from './replaceInText';

export const cmTransformToReadableText = (
  levelHolder: CmComBracketLevelHolder,
  text: string | nil,
  textCase: TextCase | nil,
  squareBracketsMode: CmComTextSquareBracketsMode,
  extraDisplayableChars?: string,
) => {
  if (text) {
    if (squareBracketsMode) text = squareBracketsReplacers[squareBracketsMode](text);
    if (textCase !== TextCase.Capitalize) text = textToCapitalizeSlavicCase(text);

    text = mappers[textCase ?? defaultTextCase](text, true);
    text = replaceInText(levelHolder, text, extraDisplayableChars);
    if (textCase !== TextCase.Uppercase) text = upperCasesLeadLettersText(text);
  } else text = '';

  return { text, ...levelHolder };
};

/////////////////////////////////////////
/////////////////////////////////////////
/////////////////////////////////////////
/////////////////////////////////////////

const upperCasesLeadLettersText = (text: string) =>
  text.replace(
    makeRegExp(`/(?:[${preps}]\\s|(?<![${slavicLowerLettersStr}])[${anyQuotesStr}])[${slavicLowerLettersStr}]/gi`),
    textToUpperCase,
  );

const preps = '.!?';

const mappers: Record<TextCase, (line: string, isMultiline?: boolean) => string> = {
  [TextCase.Capitalize]: textToCapitalizeSlavicCase,
  [TextCase.Uppercase]: textToUpperCase,
  [TextCase.AsIs]: itIt,
};
