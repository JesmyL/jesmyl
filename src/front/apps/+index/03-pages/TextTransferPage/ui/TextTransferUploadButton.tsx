import { translateBase } from '#basis/locale';
import { constantsConfigAtom } from '#basis/state/constantsAtom';
import { FileInput } from '#shared/ui/FileInput';
import { TheButton } from '#shared/ui/TheButton';
import { usePrompt } from '#shared/ui/modal';
import { useAtomValue } from 'atomaric';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { indexTextTransferPutFile } from '../lib/putTextTransferFile';
import { indexTextTransferSecretKeyAtom } from '../model/model';

export const IndexTextTransferUploadButton = () => {
  const { maxTransferFileSize } = useAtomValue(constantsConfigAtom);
  const prompt = usePrompt();

  const upload = async (file: File) => {
    if (!indexTextTransferSecretKeyAtom.get()) {
      const cipher = await prompt(
        translateBase(BaseLocaleKey.TextTransferPlainFilePrompt),
        translateBase(BaseLocaleKey.TextTransferSecretKey),
        '',
        { placeholder: translateBase(BaseLocaleKey.TextTransferSecretKey) },
      );

      if (cipher == null) return;
      if (cipher) indexTextTransferSecretKeyAtom.set(cipher);
    }

    void indexTextTransferPutFile(file, maxTransferFileSize);
  };

  return (
    <FileInput
      onFilesSelect={files => {
        const [file] = files;
        if (file) void upload(file);
      }}
      renderTrigger={({ fileInputRef }) => (
        <TheButton
          className="self-start px-3 py-0.5 text-xs"
          onClick={() => fileInputRef.current?.click()}
        >
          {translateBase(BaseLocaleKey.ConfigPickFile, { v: false, max: maxTransferFileSize })}
        </TheButton>
      )}
    />
  );
};
