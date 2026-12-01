import { translateBase } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { useAtomValue } from 'atomaric';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { indexTextTransferSecretKeyAtom } from '../model/model';

export const IndexTextTransferHead = () => {
  const secretKey = useAtomValue(indexTextTransferSecretKeyAtom);

  return (
    <TextInput
      className="h-6 w-full min-w-0 px-1.5 py-0 text-xs"
      type="password"
      placeholder={translateBase(BaseLocaleKey.TextTransferSecretKey)}
      value={secretKey}
      onInput={indexTextTransferSecretKeyAtom.set}
    />
  );
};
