import { describe, expect, it, vi } from 'vitest';
import { backLocaleError } from 'back/locales/back';
import { Langi } from 'shared/api';
import { takeLangSystemCode } from 'shared/const/+locale';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { DashReportEmailKind } from 'shared/model/index/visitsDashboard';
import { sendChangesEmail } from './visits';

const { sendEmailMessage, recipientStore } = vi.hoisted(() => ({
  sendEmailMessage: vi.fn(async (_key: unknown, _options: { to: string; subject: string; html: string }) => {}),
  recipientStore: [
    { email: 'ru@example.com', langi: 0, kinds: [1] },
    { email: 'en@example.com', langi: 3, kinds: [1] },
    { email: 'report@example.com', langi: 0, kinds: [0] },
  ],
}));

vi.mock('back/sides/emailer/lib/sendEmailMessage', () => ({ sendEmailMessage }));

vi.mock('back/apps/index/file-stores', async importOriginal => {
  const actual = await importOriginal<typeof import('back/apps/index/file-stores')>();

  return {
    ...actual,
    takeDashReportKindRecipients: (kind: DashReportEmailKind) =>
      Object.fromEntries(
        recipientStore
          .filter(recipient => recipient.kinds.includes(kind))
          .map(recipient => [recipient.email, recipient.langi]),
      ) as Record<string, Langi>,
  };
});

const subjectDateOptions = { day: '2-digit', year: 'numeric', month: '2-digit', weekday: 'short' } as const;
const subjectFor = (langi: Langi) =>
  `SYSTEM: ${new Date().toLocaleDateString(takeLangSystemCode(langi), subjectDateOptions)} (Changes)`;

describe('sendChangesEmail', () => {
  it('renders subject and body per recipient stored langi and sends no self mirror', async () => {
    await sendChangesEmail(backLocaleError(BackLocaleKey.SchUnknownRole));

    expect(sendEmailMessage).toHaveBeenCalledTimes(2);

    const optionsByEmail = new Map(sendEmailMessage.mock.calls.map(([, options]) => [options.to, options] as const));

    expect([...optionsByEmail.keys()].sort()).toEqual(['en@example.com', 'ru@example.com']);
    expect(optionsByEmail.has('report@example.com')).toBe(false);
    expect(optionsByEmail.get('ru@example.com')).toMatchObject({ subject: subjectFor(Langi.Ru), html: 'Неизвестный' });
    expect(optionsByEmail.get('en@example.com')).toMatchObject({ subject: subjectFor(Langi.En), html: 'Unknown' });
  });
});
