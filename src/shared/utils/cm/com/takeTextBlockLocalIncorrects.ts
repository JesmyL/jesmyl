import { makeRegExp } from 'regexpert';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { IIncorrects } from 'shared/model/cm/Incorrects';
import {
  displayableTextBlockSymbolsStr,
  doubleQuotesStr,
  replacableAvailableCharsStr,
  singleQuotesStr,
  slavicLowerLettersStr,
} from './const';
import { IncorrectsTranslate } from './incorrectsTranslate.model';
import { takeTextBlockIncorrectSymbols } from './takeTextBlockIncorrectSymbols';
import { takeTextBlockQuotesIncorrects } from './takeTextBlockQuotesIncorrects';
import { translateIncorrects } from './translateIncorrects';

export const makeTextBlockForIncorrects = (text: string) =>
  text.replace(
    makeRegExp(
      `/([${displayableTextBlockSymbolsStr}${slavicLowerLettersStr}${doubleQuotesStr}${singleQuotesStr}${replacableAvailableCharsStr}]) \\[\\[?|](?=\\n|$)/gi`,
    ),
    (all, $1) => (all.endsWith(']') ? ')' : $1 + ' ('),
  );

export const takeTextBlockLocalIncorrects = (
  text: string = '',
  extraAvailSymbols = '',
  translate: IncorrectsTranslate = translateIncorrects,
): IIncorrects | null => {
  text = makeTextBlockForIncorrects(text);
  const { mistakes, textWithIncorrects, isIncorrect } = takeTextBlockIncorrectSymbols(text, extraAvailSymbols);

  if (isIncorrect) {
    return {
      errors: [
        {
          message: translate(BaseLocaleKey.CmIncorrectSymbolsPresent, { m: mistakes, t: textWithIncorrects }) + '\n\n',
        },
      ],
    };
  }

  return takeTextBlockQuotesIncorrects(text, translate);
};
