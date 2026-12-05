import { translateEditorBase } from '#basis/locale';
import { SendButton } from '#shared/ui/sends/send-button/SendButton';
import { TextInput } from '#shared/ui/TextInput';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { useEffect, useState } from 'react';
import { CmMp3ContainsPageResult } from 'shared/api';
import { Bool } from 'shared/enums';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { itInvokeIt, itIt } from 'shared/utils';
import { cmEditorClientTsjrpcMethods } from '../lib/cm-editor.tsjrpc.methods';
import { useCmMp3Rules } from '../lib/useCmMp3Rules';

export const ObserveUrlResource = ({
  onSuccess,
  availableWithTextQuery,
  onGoogleSearch,
  url: externalUrl,
  onUrlChange,
}: {
  onSuccess: (val: CmMp3ContainsPageResult) => void;
  availableWithTextQuery?: boolean;
  onGoogleSearch?: (() => string)[];
  url?: string;
  onUrlChange?: (value: string) => void;
}) => {
  const [innerUrl, setInnerUrl] = useState('');
  const url = externalUrl ?? innerUrl;
  const setUrl = onUrlChange ?? setInnerUrl;
  const [errorMessage, setErrorMessage] = useState('');
  const { data: mp3Rules } = useCmMp3Rules();

  useEffect(() => {
    try {
      const theUrl = new URL(url);
      if (mp3Rules && !mp3Rules.some(u => new URL(u.url).origin === theUrl.origin)) {
        setErrorMessage(translateEditorBase(EditorLocaleKey.CmEditorUnknownSource));
      } else setErrorMessage('');
    } catch (_e) {
      setErrorMessage(translateEditorBase(EditorLocaleKey.CmEditorInvalidUrl));
    }
  }, [url, mp3Rules]);

  return (
    <div>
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
          onSend={() => cmEditorClientTsjrpcMethods.getResourceHTMLString({ src: url })}
        />
      </div>
      {errorMessage && <div className="text-xKO">{errorMessage}</div>}

      <h2>{translateEditorBase(EditorLocaleKey.CmEditorKnownResources)}</h2>
      {mp3Rules?.map(rule => {
        return (
          (!availableWithTextQuery || rule.textQuery) && (
            <div
              key={rule.url}
              className={'flex gap-2 my-2 ' + (url.startsWith(rule.url) ? 'text-x7' : '')}
            >
              {Array.from(new Set(onGoogleSearch?.map(itInvokeIt).filter(itIt))).map(text => (
                <LazyIcon
                  key={text}
                  icon="Google"
                  onClick={() => {
                    const url = new URL('https://google.com/search');

                    url.searchParams.set('q', `site:${rule.url} ${text}`);
                    window.open(url.toString());
                  }}
                />
              ))}
              {rule.url}
            </div>
          )
        );
      })}
    </div>
  );
};
