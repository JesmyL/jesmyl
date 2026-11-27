import { translateBase, translateEditorBase } from '#basis/locale';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { mapObjectEntries } from 'shared/utils/object.utils';
import { IndexReportRecipientsAdd } from './AddRecipient';
import { IndexReportRecipientsRow } from './RecipientRow';
import { IndexReportRecipientsUsersSearch } from './UsersSearch';
import { indexReportRecipientsGridClassName, indexReportRecipientsKindTitles } from './const';
import { useIndexReportRecipients } from './useIndexReportRecipients';

export const IndexReportRecipientsSection = () => {
  const {
    recipients,
    users,
    addedUserIds,
    recipientCount,
    isRecipientsLoaded,
    isSaving,
    langi,
    setLangi,
    addRecipient,
    updateRecipient,
    removeRecipient,
  } = useIndexReportRecipients();

  return (
    <section className="rounded-2xl border border-x2/60 bg-x1/50 p-2 sm:p-3">
      <div className={`${indexReportRecipientsGridClassName} border-b border-x2/50 px-2 pb-1 text-xs text-x4`}>
        <div className="text-left">{translateBase(BaseLocaleKey.EmailLabel)}</div>
        {indexReportRecipientsKindTitles.map(([kind, title]) => (
          <div
            key={kind}
            className="text-center"
          >
            {translateEditorBase(title)}
          </div>
        ))}
        <div className="col-span-4 sm:col-span-1" />
      </div>
      {mapObjectEntries(recipients, (recipientEmail, recipient) => {
        if (!recipient) return null;

        return (
          <IndexReportRecipientsRow
            key={recipientEmail}
            recipientEmail={recipientEmail}
            recipient={recipient}
            isSaving={isSaving}
            onUpdate={update => updateRecipient(recipientEmail, update)}
            onRemove={() => removeRecipient(recipientEmail)}
          />
        );
      })}
      {!recipientCount && <div className="text-sm text-x4">{translateBase(BaseLocaleKey.EmptyList)}</div>}
      <IndexReportRecipientsAdd
        isRecipientsLoaded={isRecipientsLoaded}
        isSaving={isSaving}
        langi={langi}
        onLangiChange={setLangi}
        onAdd={addRecipient}
      />
      <IndexReportRecipientsUsersSearch
        users={users}
        addedUserIds={addedUserIds}
        langi={langi}
        isRecipientsLoaded={isRecipientsLoaded}
        isSaving={isSaving}
        onAdd={addRecipient}
        onRemove={removeRecipient}
      />
    </section>
  );
};
