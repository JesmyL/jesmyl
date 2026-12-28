import { translateBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { FileInput } from '#shared/ui/FileInput';
import { useCmEditorComAudioUpload } from '../lib/useCmEditorComAudioUpload';
import { CmComWid } from 'shared/api';
import { audioExtensionsStr, maxUploadAudioMb } from 'shared/const/cm/audio.const';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';

const audioAccept = audioExtensionsStr
  .split(' ')
  .map(ext => `.${ext}`)
  .join(',');

export const CmEditorComAudioUploadButton = ({ comw }: { comw: CmComWid }) => {
  const uploadFile = useCmEditorComAudioUpload(comw);

  return (
    <FileInput
      accept={audioAccept}
      multiple
      max={maxUploadAudioMb}
      onFilesSelect={files => {
        files.forEach(file => void uploadFile(file));
      }}
      renderTrigger={({ fileInputRef }) => (
        <Button
          icon="CloudUpload"
          className="self-start shrink-0"
          onClick={() => fileInputRef.current?.click()}
        >
          {translateBase(BaseLocaleKey.ConfigPickFile, { v: true, max: maxUploadAudioMb })}
        </Button>
      )}
    />
  );
};
