import { takeDashReportRecipients } from 'back/apps/index/file-stores';
import { sendSchedulePush } from 'back/apps/index/schedules/app-inform/web-push';
import { takeUsersByEmail } from 'back/apps/cm/edit-com-externals.tsjrpc.base/takeUsersByEmail';
import { translateBackTexts } from 'back/locales/back';
import { IExportableCom, UserId } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { objectKeys } from 'shared/utils/object.utils';

const takePushUserIds = async () => {
  const emails = objectKeys(takeDashReportRecipients());
  if (!emails.length) return [];

  const userByEmail = await takeUsersByEmail();
  const userIds: UserId[] = [];

  emails.forEach(email => {
    const user = userByEmail.get(email.trim().toLowerCase());
    if (user) userIds.push(user.id);
  });

  return userIds;
};

export const sendComSlideChangesPush = async (comRow: IExportableCom, marksCount: number, errorsCount: number) => {
  const userIds = await takePushUserIds();
  if (!userIds.length) return;

  await sendSchedulePush(userIds, langi => {
    const parts: string[] = [];
    if (errorsCount) parts.push(translateBackTexts(langi, BackLocaleKey.CmComCorrectsPushErrors, { e: errorsCount }));
    if (marksCount) parts.push(translateBackTexts(langi, BackLocaleKey.CmComCorrectsPushChanges, { s: marksCount }));

    return {
      title: translateBackTexts(langi, BackLocaleKey.CmComCorrectsPushTitle, { n: comRow.n }),
      body: parts.join(', '),
      url: `/cm/edit/coms/${comRow.w}/tr`,
      tag: 'cm-com-corrects',
    };
  });
};
