import { translateDynamic } from '#basis/locale';
import { Langi } from 'shared/api';
import { langCodeDict } from 'shared/const/+locale';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { DashReportEmailKind } from 'shared/model/index/visitsDashboard';
import { extractNumber } from 'shared/utils';
import { mapObjectEntries } from 'shared/utils/object.utils';

const takeLangiTitle = (langi: Langi) => translateDynamic(langi)(it => it[DynLocaleKey.Lang][langi]);

export const indexReportRecipientsLangiItems = mapObjectEntries(langCodeDict, langi => {
  const langiId = extractNumber(langi);

  return { id: langiId, title: takeLangiTitle(langiId) };
});

export const indexReportRecipientsGridClassName =
  'grid grid-cols-[minmax(0,1fr)_repeat(3,3rem)] items-center gap-x-2 sm:grid-cols-[minmax(0,1fr)_repeat(3,3rem)_minmax(11rem,14rem)]';

export const indexReportRecipientsKindTitles = [
  [DashReportEmailKind.Report, EditorLocaleKey.VisitsReportKindReport],
  [DashReportEmailKind.Changes, EditorLocaleKey.VisitsChanges],
  [DashReportEmailKind.Watchdog, EditorLocaleKey.VisitsReportKindWatchdog],
] as const;
