import { translateBase } from '#basis/locale';
import { CopyTextButton } from '#shared/ui/CopyTextButton';
import { TheButton } from '#shared/ui/TheButton';
import { TextTransferWindow } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { indexTextTransferDeviceDetailsAtom } from '../model/model';
import { IndexTextTransferKeyMismatchOverlay } from './TextTransferKeyMismatchOverlay';
import { IndexTextTransferLockIcon } from './TextTransferLockIcon';

export const IndexTextTransferWindowCard = ({
  window,
  isMine,
  isEncryptionOn,
  isKeyMissing,
  ownText,
  decryptedText,
  onOwnTextChange,
}: {
  window: TextTransferWindow;
  isMine: boolean;
  isEncryptionOn: boolean;
  isKeyMissing: boolean;
  ownText: string;
  decryptedText: string | false | undefined;
  onOwnTextChange: (text: string) => void;
}) => {
  const isMismatch = !isMine && window.isEncrypted && (isKeyMissing || decryptedText === false);
  const text = isMine
    ? ownText
    : window.isEncrypted
      ? typeof decryptedText === 'string'
        ? decryptedText
        : ''
      : window.text;

  return (
    <div
      className={`relative flex custom-align-items min-h-40 max-h-[50%] flex-1 flex-col rounded bg-x2/40 p-2 ${isMine ? 'border border-x7' : ''}`}
    >
      <div className="flex items-center gap-2 pb-1">
        <div
          className="pointer flex min-w-0 flex-1 items-center gap-2"
          onClick={() => indexTextTransferDeviceDetailsAtom.set(window)}
        >
          <span className="text-xl">{window.emoji}</span>
          <span className="min-w-0 flex-1 truncate text-xs opacity-70">
            {[window.browser, window.os].filter(Boolean).join(' · ')}
          </span>
        </div>
        <IndexTextTransferLockIcon isEncrypted={isMine ? isEncryptionOn : window.isEncrypted} />
        {isMine || !text || (
          <CopyTextButton
            text={text}
            withoutIcon
            description={<TheButton className="px-3 py-0.5 text-xs">{translateBase(BaseLocaleKey.Copy)}</TheButton>}
          />
        )}
      </div>
      <textarea
        className="min-h-0 w-full flex-1 resize-none bg-transparent!"
        value={text}
        readOnly={!isMine}
        onChange={isMine ? event => onOwnTextChange(event.currentTarget.value) : undefined}
      />
      {isMismatch && <IndexTextTransferKeyMismatchOverlay />}
    </div>
  );
};
