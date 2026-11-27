import { translateEditorBase } from '#basis/locale';
import { Dropdown } from '#shared/ui/dropdown/Dropdown';
import { useConfirm } from '#shared/ui/modal';
import { IconCheckbox } from '#shared/ui/the-icon/IconCheckbox';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { DashReportRecipient } from 'shared/model/index/visitsDashboard';
import { twMerge } from 'tailwind-merge';
import {
  indexReportRecipientsGridClassName,
  indexReportRecipientsKindTitles,
  indexReportRecipientsLangiItems,
} from './const';

type Props = {
  recipientEmail: string;
  recipient: DashReportRecipient;
  isSaving: boolean;
  onUpdate: (update: Partial<DashReportRecipient>) => void;
  onRemove: () => void;
};

export const IndexReportRecipientsRow = ({ recipientEmail, recipient, isSaving, onUpdate, onRemove }: Props) => {
  const confirm = useConfirm();
  const { kinds, langi } = recipient;

  return (
    <div className={twMerge(indexReportRecipientsGridClassName, 'even:bg-x2/40 rounded-lg px-2 py-1')}>
      <div className="min-w-0 truncate text-sm text-x3">{recipientEmail}</div>
      {indexReportRecipientsKindTitles.map(([kind]) => (
        <div
          key={kind}
          className="flex justify-center"
        >
          <IconCheckbox
            checked={kinds.includes(kind)}
            disabled={isSaving}
            onChange={is => onUpdate({ kinds: is ? [...kinds, kind] : kinds.filter(it => it !== kind) })}
          />
        </div>
      ))}
      <div className="col-span-4 flex items-center justify-end gap-1 sm:col-span-1">
        <div className="min-w-0 flex-1 overflow-hidden">
          <Dropdown
            className="h-7 w-full min-w-0 rounded-md border border-ring bg-x1 px-2 text-xs text-x4"
            disabled={isSaving}
            id={langi}
            onSelectId={langi => onUpdate({ langi })}
            items={indexReportRecipientsLangiItems}
          />
        </div>
        <TheIconButton
          className="shrink-0"
          icon="Delete02"
          iconClassName="size-6 text-x4 hover:text-x3"
          disabled={isSaving}
          onClick={async () => {
            if (
              await confirm(
                translateEditorBase(EditorLocaleKey.VisitsReportRecipientRemoveConfirm, { e: recipientEmail }),
              )
            )
              onRemove();
          }}
        />
      </div>
    </div>
  );
};
