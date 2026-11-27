import { takeDashReportKindRecipients } from 'back/apps/index/file-stores';
import { sendSchedulePush } from 'back/apps/index/schedules/app-inform/web-push';
import { takeAllUsersTiny } from 'back/apps/index/tinies/userTiny';
import { translateBackTexts } from 'back/locales/back';
import { sendEmailMessage } from 'back/sides/emailer/lib/sendEmailMessage';
import { EmailerAuthConfigKey } from 'back/sides/emailer/model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { DashReportEmailKind } from 'shared/model/index/visitsDashboard';
import { mapObjectEntries } from 'shared/utils/object.utils';
import { watchdogPushTag, watchdogPushUrl } from './model';

const sendDowntimeEmails = (minutes: number) =>
  Promise.all(
    mapObjectEntries(takeDashReportKindRecipients(DashReportEmailKind.Watchdog), async (email, langi) => {
      try {
        await sendEmailMessage(EmailerAuthConfigKey.Self, {
          to: email,
          subject: translateBackTexts(langi, BackLocaleKey.WatchdogDowntimeEmailSubject, { m: minutes }),
          html: translateBackTexts(langi, BackLocaleKey.WatchdogDowntimeEmailHtml, { m: minutes }),
        });
      } catch (error) {
        console.error('Watchdog email sending error', email, error);
      }
    }),
  );

const sendDowntimePush = async (minutes: number) => {
  try {
    const userIds = (await takeAllUsersTiny()).filter(user => user.r === 'TOP').map(user => user.id);

    if (!userIds.length) return;

    await sendSchedulePush(userIds, langi => ({
      title: translateBackTexts(langi, BackLocaleKey.WatchdogDowntimePushTitle),
      body: translateBackTexts(langi, BackLocaleKey.WatchdogDowntimePushBody, { m: minutes }),
      url: watchdogPushUrl,
      tag: watchdogPushTag,
    }));
  } catch (error) {
    console.error('Watchdog push sending error', error);
  }
};

export const informAboutServiceDowntime = async (minutes: number) => {
  await sendDowntimeEmails(minutes);
  await sendDowntimePush(minutes);
};
