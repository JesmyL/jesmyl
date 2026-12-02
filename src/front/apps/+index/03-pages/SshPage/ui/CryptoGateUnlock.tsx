import { translateTop } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { TheButton } from '#shared/ui/TheButton';
import { useState } from 'react';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';

type Props = {
  isPending: boolean;
  onUnlock: (password: string) => Promise<void>;
};

export const IndexSshCryptoGateUnlock = ({ isPending, onUnlock }: Props) => {
  const [password, setPassword] = useState('');

  return (
    <>
      <TextInput
        type="password"
        value={password}
        onInput={setPassword}
        onKeyDown={event => {
          if (event.key === 'Enter' && !isPending) void onUnlock(password);
        }}
      />
      <TheButton
        className="self-center"
        disabled={isPending}
        onClick={() => void onUnlock(password)}
      >
        {translateTop(TopKey.SshUnlock)}
      </TheButton>
    </>
  );
};
