import { translateEditorBase } from '#basis/locale';
import { SendButton } from '#shared/ui/sends/send-button/SendButton';
import { TextInput } from '#shared/ui/TextInput';
import { Bool } from 'shared/enums';
import { CmMp3PageResource } from 'shared/model/cm/mp3.model';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { cmEditorClientTsjrpcMethods } from '../lib/cm-editor.tsjrpc.methods';

export const UrlObserverForm = ({
  url,
  setUrl,
  errorMessage,
  onSuccess,
}: {
  url: string;
  setUrl: (value: string) => void;
  errorMessage: string;
  onSuccess: (val: CmMp3PageResource) => void;
}) => {
  return (
    <>
      <div className="flex flex-between gap-2">
        <TextInput
          className="url-observer-input-wrapper w-[50%]"
          st-mood="2"
          placeholder={translateEditorBase(EditorLocaleKey.CmEditorUrlText, { v: Bool.False })}
          value={url}
          onInput={setUrl}
        />
        <SendButton
          className="url-observer-send-button"
          title={translateEditorBase(EditorLocaleKey.CmEditorObserveUrl)}
          disabled={!url || !!errorMessage}
          onSuccess={onSuccess}
          onSend={() => cmEditorClientTsjrpcMethods.takeResourceMp3({ src: url })}
        />
      </div>
      {errorMessage && <div className="text-xKO">{errorMessage}</div>}
    </>
  );
};
