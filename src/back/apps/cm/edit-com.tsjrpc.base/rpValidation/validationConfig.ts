import { Langi } from 'shared/api';
import { CmComRpValidationConfig } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { displayableTextBlockCharsStr, textBlockAvailSymbolsStr } from 'shared/utils/cm/com/const';
import { enRegExpHelpLines, enReplaceToHelpLines } from './validationConfig.en';
import { kzRegExpHelpLines, kzReplaceToHelpLines } from './validationConfig.kz';
import { ruRegExpHelpLines, ruReplaceToHelpLines } from './validationConfig.ru';
import { uaRegExpHelpLines, uaReplaceToHelpLines } from './validationConfig.ua';

export const cmComRpValidationPatterns = {
  placeholdersPattern: "\\$\\d+|\\$[&$`']|\\$<[^>]*>|\\\\k<[^>]*>",
  allowedSymbolsPattern: `${displayableTextBlockCharsStr}${textBlockAvailSymbolsStr}`,
};

const texts: Record<Langi, { replaceTo: string[]; regExp: string[] }> = {
  [Langi.Ru]: { replaceTo: ruReplaceToHelpLines, regExp: ruRegExpHelpLines },
  [Langi.En]: { replaceTo: enReplaceToHelpLines, regExp: enRegExpHelpLines },
  [Langi.Kz]: { replaceTo: kzReplaceToHelpLines, regExp: kzRegExpHelpLines },
  [Langi.Ua]: { replaceTo: uaReplaceToHelpLines, regExp: uaRegExpHelpLines },
};

const takeLines = (lines: string[] | nil, fallback: string[]) => (lines?.length ? lines : fallback);

export const takeCmComRpValidationConfig = (langi?: Langi): CmComRpValidationConfig => {
  const fallback = texts[Langi.Ru];
  const lines = langi == null ? fallback : (texts[langi] ?? fallback);

  return {
    ...cmComRpValidationPatterns,
    replaceToHelpText: takeLines(lines.replaceTo, fallback.replaceTo).join('\n'),
    regExpHelpText: takeLines(lines.regExp, fallback.regExp).join('\n'),
  };
};
