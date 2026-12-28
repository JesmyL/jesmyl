import { constantsConfigFileStore } from 'back/apps/index/schedules/file-stores';
import { translateBaseTexts } from 'back/locales/base';
import { Langi } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { IIncorrects } from 'shared/model/cm/Incorrects';
import { eeTextIncorrects } from 'shared/utils/cm/com/eeTextIncorrects';
import { makeTextBlockForIncorrects } from 'shared/utils/cm/com/takeTextBlockLocalIncorrects';
import { takeTextBlockQuotesIncorrects } from 'shared/utils/cm/com/takeTextBlockQuotesIncorrects';
import { textLinesLengthIncorrects } from 'shared/utils/cm/com/textLinesLengthIncorrects';
import { eePackFileStore } from '../../file-stores';

const translate = (langi: Langi | und, key: BaseLocaleKey, interpolation: Record<string, string | number | boolean>) =>
  translateBaseTexts(langi, key, interpolation);

const trimBlockErrorMessage = (message: string) => message.split('\n')[0];

const pushErrors = (errors: string[], incorrects?: IIncorrects | null) =>
  incorrects?.errors?.forEach(({ message }) => errors.push(trimBlockErrorMessage(message)));

const pushWarnings = (errors: string[], incorrects?: IIncorrects | null) =>
  incorrects?.warnings?.forEach(({ message }) => errors.push(trimBlockErrorMessage(message)));

export const takeCmComRpBlockErrors = (resultingText: string, langi?: Langi): string[] => {
  const errors: string[] = [];

  pushErrors(
    errors,
    textLinesLengthIncorrects(resultingText, constantsConfigFileStore.getValue().maxAvailableComLineLength),
  );
  pushWarnings(
    errors,
    takeTextBlockQuotesIncorrects(makeTextBlockForIncorrects(resultingText), (key, interpolation) =>
      translate(langi, key, interpolation),
    ),
  );
  pushErrors(errors, eeTextIncorrects(makeTextBlockForIncorrects(resultingText), eePackFileStore.getValue()));

  return errors;
};
