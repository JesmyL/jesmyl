import { translateBase } from '#basis/locale';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';

export const IndexTextTransferKeyMismatchOverlay = () => (
  <div className="absolute inset-0 z-10 flex items-center justify-center rounded bg-xKO px-2 text-center text-[.75em] text-x3">
    {translateBase(BaseLocaleKey.TextTransferKeyMismatch)}
  </div>
);
