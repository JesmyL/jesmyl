import { translateBase, translateEditorBase } from '#basis/locale';
import { DebouncedSearchInput } from '#shared/ui/DebouncedSearchInput';
import { useConfirm } from '#shared/ui/modal';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { atom, useAtomValue } from 'atomaric';
import { useMemo, useState } from 'react';
import { Langi, UserId } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

type Props = {
  users: { id: UserId; name: string; email: string }[];
  addedUserIds: Set<UserId>;
  langi: Langi;
  isRecipientsLoaded: boolean;
  isSaving: boolean;
  onAdd: (email: string, langi: Langi) => Promise<boolean>;
  onRemove: (email: string) => void;
};

export const IndexReportRecipientsUsersSearch = ({
  users,
  addedUserIds,
  langi,
  isRecipientsLoaded,
  isSaving,
  onAdd,
  onRemove,
}: Props) => {
  const confirm = useConfirm();
  const [searchTermAtom] = useState(() => atom(''));
  const searchTerm = useAtomValue(searchTermAtom).trim().toLowerCase();
  const filteredUsers = useMemo(
    () => users.filter(user => !searchTerm || `${user.name} ${user.email}`.toLowerCase().includes(searchTerm)),
    [users, searchTerm],
  );

  return (
    <div className="mt-2 border-t border-x2/50 pt-2">
      <DebouncedSearchInput
        className="debounced-searcher round-styled mb-2"
        placeholder={translateBase(BaseLocaleKey.Search)}
        termAtom={searchTermAtom}
      />
      {!filteredUsers.length || (
        <div className="flex max-h-64 flex-col gap-1 overflow-y-auto">
          {filteredUsers.map(user => (
            <div
              key={user.id}
              className="flex min-w-0 items-center gap-2 rounded-lg px-2 py-1 text-sm text-x3 even:bg-x2/40"
            >
              <span className="min-w-0 flex-1 truncate">{`${user.name} — ${user.email}`}</span>
              <IconCheckbox
                checked={addedUserIds.has(user.id)}
                disabled={isSaving || !isRecipientsLoaded}
                onChange={is => {
                  if (is) void onAdd(user.email, langi);
                  else
                    void confirm(
                      translateEditorBase(EditorLocaleKey.VisitsReportRecipientRemoveConfirm, { e: user.email }),
                    ).then(ok => {
                      if (ok) onRemove(user.email);
                    });
                }}
              />
            </div>
          ))}
        </div>
      )}
      {!filteredUsers.length && <div className="text-sm text-x4">{translateBase(BaseLocaleKey.EmptyList)}</div>}
    </div>
  );
};
