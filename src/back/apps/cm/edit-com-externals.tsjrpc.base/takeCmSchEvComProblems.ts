import { translateBackTexts } from 'back/locales/back';
import { Langi, LocalSokiAuth } from 'shared/api';
import { ScheduleWidgetDayEventMi, ScheduleWidgetDayi } from 'shared/api/complect/schedule-widget';
import { CmSchEvComProblems } from 'shared/api/tsjrpc/cm/edit-com-externals.model';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';
import { SchId } from 'back/drizzle/schema/schedule';
import { cmSmartSearchFilterDict } from '../smart-search/cmSmartSearchFilterDict';
import { takeCmScheduleEventProblemFilterDict } from '../smart-search/takeCmScheduleEventProblemFilterDict';
import { takeCmScheduleEventReadableFilterKeys } from '../smart-search/takeCmScheduleEventReadableFilterKeys';
import { takeCmSchEvComws } from './takeCmSchEvComws';

export const takeCmSchEvComProblems = async (
  schId: SchId,
  dayi: ScheduleWidgetDayi,
  eventMi: ScheduleWidgetDayEventMi,
  auth: LocalSokiAuth | nil,
  langi: Langi | nil,
) => {
  const problems: CmSchEvComProblems = {};

  const readableKeys = await takeCmScheduleEventReadableFilterKeys(auth?.login);
  if (!readableKeys.length) return problems;

  const comws = await takeCmSchEvComws(schId, dayi, eventMi);
  if (!comws.length) return problems;

  const readableKeySet = new Set(readableKeys);
  const problemFilterDict = await takeCmScheduleEventProblemFilterDict();

  for (const comw of comws) {
    const keys = (problemFilterDict[comw] ?? []).filter(key => readableKeySet.has(key));
    const firstKey = keys[0];
    if (!firstKey) continue;

    problems[comw] = {
      titles: keys.map(key => translateBackTexts(langi ?? undefined, key)),
      tab: cmSmartSearchFilterDict[firstKey]?.tab ?? CmEditorComTab.Watch,
    };
  }

  return problems;
};
