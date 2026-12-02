import { translateBase, translateTop } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { TheButton } from '#shared/ui/TheButton';
import { useState } from 'react';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';

type Props = {
  isPending: boolean;
  onCreate: (name: string, password: string) => Promise<void>;
};

export const IndexSshCryptoGateCreate = ({ isPending, onCreate }: Props) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState('');

  const create = () => {
    if (isPending) return;

    if (password !== repeat) {
      setError(translateTop(TopKey.SshPasswordsMismatch));
      return;
    }

    setError('');
    void onCreate(name, password);
  };

  return (
    <>
      <TextInput
        placeholder={translateTop(TopKey.SshAccountName)}
        value={name}
        onInput={setName}
      />
      <TextInput
        type="password"
        placeholder={translateTop(TopKey.SshCryptoPassword)}
        value={password}
        onInput={setPassword}
      />
      <TextInput
        type="password"
        placeholder={translateTop(TopKey.SshRepeatPassword)}
        value={repeat}
        onInput={setRepeat}
        onKeyDown={event => {
          if (event.key === 'Enter') create();
        }}
      />
      {error && <div className="text-center text-sm text-xKO">{error}</div>}
      <TheButton
        className="self-center"
        disabled={isPending}
        onClick={create}
      >
        {translateBase(BaseLocaleKey.Create)}
      </TheButton>
    </>
  );
};
