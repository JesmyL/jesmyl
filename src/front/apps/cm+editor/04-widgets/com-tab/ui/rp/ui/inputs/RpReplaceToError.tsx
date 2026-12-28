import { translateBase } from '#basis/locale';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { CmComTextReplacementInvalidSymbols } from 'shared/utils/cm/com/textReplacement';

export const CmEditorComTabRpReplaceToError = ({
  invalidSymbols: { mistakes, textWithIncorrects },
}: {
  invalidSymbols: CmComTextReplacementInvalidSymbols;
}) => (
  <div className="whitespace-pre-line text-xKO">
    {translateBase(BaseLocaleKey.CmIncorrectSymbolsPresent, { m: mistakes, t: textWithIncorrects })}
  </div>
);
