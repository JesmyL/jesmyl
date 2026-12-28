import { CmComTextSquareBracketsMode } from 'shared/api';
import { TextCase } from 'shared/model/common';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { IIncorrects } from 'shared/model/cm/Incorrects';
import { cmTransformToReadableText } from '../transformToReadableText';
import { IncorrectsTranslate } from './incorrectsTranslate.model';
import { translateIncorrects } from './translateIncorrects';

export const takeTextBlockQuotesIncorrects = (
  text: string,
  translate: IncorrectsTranslate = translateIncorrects,
): IIncorrects | null => {
  const { level } = cmTransformToReadableText(
    { level: 0 },
    text,
    TextCase.Capitalize,
    CmComTextSquareBracketsMode.AsIs,
  );

  if (!level) return null;

  return {
    warnings: [
      {
        message: translate(BaseLocaleKey.CmUnpairedQuotesWarning, { n: Math.abs(level), o: level < 0 }) + '\n\n',
      },
    ],
  };
};
