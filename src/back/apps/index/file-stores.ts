import { FileStore } from 'back/complect/FileStore';
import { NounPronsType } from 'back/complect/model';
import { backConfig } from 'back/config/backConfig';
import { lazyEnvJson } from 'back/envJson';
import { DeviceId, Langi, LocalSokiAuth } from 'shared/api';
import { IndexValues } from 'shared/model/index/other';
import { DashReportEmailKind, DashReportRecipient, dashReportEmailKinds } from 'shared/model/index/visitsDashboard';
import { iife } from 'shared/utils';
import { mapObjectEntries, objectKeys } from 'shared/utils/object.utils';
import { StameskaIconName, stameskaIconPack } from 'stameska-icon/pack';

export const nounsFileStorage = new FileStore<NounPronsType>('/apps/index/nouns.json', { words: {} });
export const pronounsFileStorage = new FileStore<NounPronsType>('/apps/index/pronouns.json', { words: {} });

export const indexStameskaIconsFileStore = new FileStore<typeof stameskaIconPack>('/stameska-icons', null as never);

export const appVersionFileStore = new FileStore<{ num: number }>('/+version.json', { num: 0 });
export const appVersionReleasesFileStore = new FileStore<PRecord<string, number>>('/+versionReleases.json', {});
export const valuesFileStore = new FileStore<IndexValues>('/values', {});

if (!backConfig.isTest) {
  if (!valuesFileStore.getValue().desktopLinuxDownLink)
    valuesFileStore.setValue(prev => ({
      ...prev,
      desktopLinuxDownLink: `https://${lazyEnvJson().host}/down/JESMYL_PRO.AppImage`,
    }));

  if (!valuesFileStore.getValue().desktopWindowsDownLink)
    valuesFileStore.setValue(prev => ({
      ...prev,
      desktopWindowsDownLink: `https://${lazyEnvJson().host}/down/JESMYL_PRO.exe`,
    }));
}

export const sentEmailOTPFileStorage = new FileStore<
  { otp: number; ts: number; deviceId: DeviceId | nil; auth: LocalSokiAuth }[]
>('/apps/index/sentEmailOTP', []);

export const dashReportRecipientsFileStorage = new FileStore<PRecord<string, Langi | DashReportRecipient>>(
  '/apps/index/dashReportRecipients',
  {},
);

/** Возвращает получателей без учёта видов, донастраивая записи старого формата (число-язык → все виды). */
export const takeDashReportRecipients = (): PRecord<string, DashReportRecipient> => {
  const recipients: PRecord<string, DashReportRecipient> = {};

  mapObjectEntries(dashReportRecipientsFileStorage.getValue(), (email, recipient) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (typeof recipient === 'number') recipients[normalizedEmail] = { langi: recipient, kinds: dashReportEmailKinds };
    else if (recipient) recipients[normalizedEmail] = recipient;
  });

  return recipients;
};

/** Возвращает получателей конкретного вида писем, донастраивая записи старого формата (число-язык → все виды). */
export const takeDashReportKindRecipients = (kind: DashReportEmailKind): PRecord<string, Langi> => {
  const recipients: PRecord<string, Langi> = {};

  mapObjectEntries(takeDashReportRecipients(), (email, recipient) => {
    if (recipient?.kinds.includes(kind)) recipients[email] = recipient.langi;
  });

  return recipients;
};

export const otherFooterIconFileStore = new FileStore<{
  iconNames: StameskaIconName[];
  icon: StameskaIconName | nil;
  m: number;
}>('/apps/index/otherFooterIcon.json', { iconNames: [], icon: null, m: 0 });

iife(() => {
  const store = otherFooterIconFileStore.getValue();
  const existingIconNames = new Set(objectKeys(stameskaIconPack));
  const iconNames = store.iconNames.filter(iconName => existingIconNames.has(iconName));
  let isStoreChanged = iconNames.length !== store.iconNames.length;

  if (store.icon && !existingIconNames.has(store.icon)) {
    store.icon = null;
    isStoreChanged = true;
  }

  if (!isStoreChanged) return;

  store.iconNames = iconNames;
  otherFooterIconFileStore.saveValue();
});
