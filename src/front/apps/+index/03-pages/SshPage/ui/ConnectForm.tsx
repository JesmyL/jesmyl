import { translateBase, translateTop } from '#basis/locale';
import { TextInput } from '#shared/ui/TextInput';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { TheButton } from '#shared/ui/TheButton';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { indexSshEditingKeyAtom } from '../model/model';
import { useIndexSshConnectForm } from '../lib/useConnectForm';

export const IndexSshConnectForm = () => {
  const form = useIndexSshConnectForm();

  return (
    <div className="flex w-full max-w-md min-w-0 shrink-0 flex-col gap-2 rounded-lg border border-x4/60 bg-x2/30 p-2">
      <TextInput
        placeholder={translateTop(TopKey.SshConnectionName)}
        value={form.name}
        onInput={form.setName}
      />
      <TextInput
        placeholder={translateTop(TopKey.SshHost)}
        value={form.host}
        onInput={form.setHost}
      />
      <TextInput
        type="number"
        placeholder={translateTop(TopKey.SshPort)}
        value={form.port}
        onInput={form.setPort}
      />
      <TextInput
        placeholder={translateTop(TopKey.SshLogin)}
        value={form.login}
        onInput={form.setLogin}
      />
      <TextInput
        type="password"
        placeholder={translateTop(TopKey.SshPassword)}
        value={form.password}
        onInput={form.setPassword}
      />
      {!form.isEditing && (
        <IconCheckbox
          checked={form.isRemember}
          onChange={form.setRemember}
          postfix={translateTop(TopKey.SshRemember)}
        />
      )}
      <div className="flex items-center gap-2">
        <TheButton
          disabled={form.isPending}
          onClick={form.isEditing ? form.save : form.connect}
        >
          {form.isEditing ? translateBase(BaseLocaleKey.Save) : translateTop(TopKey.SshConnect)}
        </TheButton>
        {form.isEditing && (
          <TheIconButton
            icon="Cancel01"
            onClick={() => indexSshEditingKeyAtom.set(null)}
          />
        )}
      </div>
    </div>
  );
};
