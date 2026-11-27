import { currentLangiAtom, translateEditorBase } from '#basis/locale';
import { QueryKey } from '#basis/model/QueryKey.model';
import { makeToastKOMoodConfig, makeToastOKMoodConfig } from '#shared/ui/modal';
import { indexDashTsjrpcClient } from '$index/shared/tsjrpc';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Langi } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { DashReportRecipient, dashReportEmailKinds } from 'shared/model/index/visitsDashboard';
import { objectKeys } from 'shared/utils/object.utils';
import { toast } from 'sonner';

export const useIndexReportRecipients = () => {
  const [isSaving, setIsSaving] = useState(false);
  const [langi, setLangi] = useState<Langi>(() => currentLangiAtom.get());
  const queryClient = useQueryClient();
  const recipientsQuery = useQuery({
    queryKey: [QueryKey.DashReportRecipients],
    queryFn: () => indexDashTsjrpcClient.getDashReportRecipients_v1(),
  });
  const usersQuery = useQuery({
    queryKey: [QueryKey.DashReportSelectableUsers],
    queryFn: () => indexDashTsjrpcClient.getDashReportSelectableUsers(),
  });
  const recipients = useMemo(() => recipientsQuery.data ?? {}, [recipientsQuery.data]);
  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data]);
  const recipientEmails = useMemo(() => new Set(objectKeys(recipients)), [recipients]);
  const addedUserIds = useMemo(
    () => new Set(users.filter(user => recipientEmails.has(user.email.trim().toLowerCase())).map(user => user.id)),
    [users, recipientEmails],
  );
  const takeFreshestRecipients = () =>
    queryClient.getQueryData<PRecord<string, DashReportRecipient>>([QueryKey.DashReportRecipients]) ?? recipients;

  const saveRecipients = async (nextRecipients: PRecord<string, DashReportRecipient>) => {
    if (isSaving) return false;

    setIsSaving(true);

    try {
      const saved = await indexDashTsjrpcClient.setDashReportRecipients_v1({ recipients: nextRecipients });
      queryClient.setQueryData([QueryKey.DashReportRecipients], saved);
      toast(translateEditorBase(EditorLocaleKey.VisitsRecipientsSaved), makeToastOKMoodConfig());
      return true;
    } catch (error) {
      toast('' + error, makeToastKOMoodConfig());
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const addRecipient = async (targetEmail: string, targetLangi: Langi) => {
    const normalizedEmail = targetEmail.trim().toLowerCase();
    if (!normalizedEmail) return false;

    return saveRecipients({
      ...takeFreshestRecipients(),
      [normalizedEmail]: { langi: targetLangi, kinds: dashReportEmailKinds },
    });
  };

  const updateRecipient = (targetEmail: string, update: Partial<DashReportRecipient>) => {
    const freshestRecipients = takeFreshestRecipients();
    const recipient = freshestRecipients[targetEmail];
    if (!recipient) return;

    void saveRecipients({
      ...freshestRecipients,
      [targetEmail]: { ...recipient, ...update },
    });
  };

  const removeRecipient = (targetEmail: string) => {
    const nextRecipients = { ...takeFreshestRecipients() };
    delete nextRecipients[targetEmail.trim().toLowerCase()];
    void saveRecipients(nextRecipients);
  };

  return {
    recipients,
    users,
    addedUserIds,
    recipientCount: recipientEmails.size,
    isRecipientsLoaded: recipientsQuery.isSuccess,
    isSaving,
    langi,
    setLangi,
    addRecipient,
    updateRecipient,
    removeRecipient,
  };
};
