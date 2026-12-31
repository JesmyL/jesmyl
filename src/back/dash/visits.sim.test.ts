import { describe, expect, it, vi } from 'vitest';
import { appVersionFileStore } from 'back/apps/index/file-stores';
import { translateBackTexts } from 'back/locales/back';
import { backLocalesRu } from 'back/locales/back/ru';
import { Langi } from 'shared/api';
import { unknownAuthUserName } from 'shared/const/unknownAuthUserName';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { dashMessageSectionSeparator } from 'shared/model/index/visitsDashboard';
import { makeDayStatsText } from './visits';

vi.mock('back/sides/emailer/file-stores', () => ({ emailerConfigFileStorage: {} }));

vi.spyOn(appVersionFileStore, 'getValue').mockReturnValue({ num: 1376 });

const stats = {
  date: '2026-11-30',
  total: 121,
  uniq: 29,
  visitors: {},
  hours: Array<number>(24).fill(0),
  versions: { 1376: 30, 1375: 43 },
  minVersion: 1297,
  anonVisits: 93,
  anonUniq: 26,
  botVisits: 0,
  botUniq: 0,
};

const visitorHeader = translateBackTexts(Langi.Ru, BackLocaleKey.VisitReportByVisitors);
const versionsHeader = translateBackTexts(Langi.Ru, BackLocaleKey.VisitReportVersions, { v: 1376 });

describe('makeDayStatsText', () => {
  it('renders every visitor and version on its own line inside blank-line separated blocks', () => {
    const text = makeDayStatsText(
      stats,
      [
        { name: 'david.keller05@mail.ru', count: 17 },
        { name: 'Евгени_С 🌞', count: 9 },
      ],
      Langi.Ru,
    );
    const lines = text.split('\n');

    expect(text).toContain(`${visitorHeader}:\ndavid.keller05@mail.ru — 17\nЕвгени_С 🌞 — 9`);
    expect(text).toContain(`${versionsHeader}:\n1376: 30\n1375: 43`);
    expect(lines.filter(line => line === '')).toHaveLength(4);
    expect(text).not.toContain(dashMessageSectionSeparator);
  });

  it('keeps an empty list label on the header line instead of dangling', () => {
    const text = makeDayStatsText({ ...stats, versions: {} }, [], Langi.Ru);

    expect(text).toContain(`${visitorHeader}: —`);
    expect(text).toContain(`${versionsHeader}: —`);
    expect(text).not.toContain(dashMessageSectionSeparator);
  });

  it('keeps the unknown-user label matching the front summary skip', () => {
    expect(backLocalesRu[BackLocaleKey.SchUnknownRole]).toBe(unknownAuthUserName);
  });
});
