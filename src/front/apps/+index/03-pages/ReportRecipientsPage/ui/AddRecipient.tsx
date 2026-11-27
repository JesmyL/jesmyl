import { translateBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { TextInput } from '#shared/ui/TextInput';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { useState } from 'react';
import { Langi } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { indexReportRecipientsLangiItems } from './const';

type Props = {
  isRecipientsLoaded: boolean;
  isSaving: boolean;
  langi: Langi;
  onLangiChange: (langi: Langi) => void;
  onAdd: (email: string, langi: Langi) => Promise<boolean>;
};

export const IndexReportRecipientsAdd = ({ isRecipientsLoaded, isSaving, langi, onLangiChange, onAdd }: Props) => {
  const [email, setEmail] = useState('');

  const add = async () => {
    if (!isRecipientsLoaded) return;
    if (await onAdd(email, langi)) setEmail('');
  };

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-x2/50 pt-2">
      <TextInput
        type="email"
        value={email}
        placeholder={translateBase(BaseLocaleKey.EmailLabel)}
        className="min-w-0 flex-1"
        onInput={setEmail}
        onKeyDown={event => {
          if (event.key === 'Enter') add();
        }}
      />
      <Dropdown
        className="h-9 rounded-md border border-ring bg-x1 px-2 text-sm text-x3"
        id={langi}
        onSelectId={onLangiChange}
        items={indexReportRecipientsLangiItems}
      />
      <Button
        variant="outline"
        className="h-auto rounded-lg border-x2/60 bg-x1/60 px-3 py-1 text-xs font-normal text-x4 shadow-none hover:bg-x1/60 hover:text-x3"
        disabled={isSaving || !isRecipientsLoaded || !email.trim()}
        onClick={add}
      >
        {translateBase(BaseLocaleKey.ToAdd)}
      </Button>
    </div>
  );
};
