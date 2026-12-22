import { translateBackTexts } from 'back/locales/back';
import { Langi, LocalSokiAuth } from 'shared/api';
import { ScheduleWidgetDayEventMi, ScheduleWidgetDayi } from 'shared/api/complect/schedule-widget';
import { CmSchEvComProblems } from 'shared/api/tsjrpc/cm/edit-com-externals.model';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';
import { SchId } from 'back/drizzle/schema/schedule';
import { cmSmartSearchErrorPriorityKeys } from '../smart-search/cmSmartSearchFilterOrder';
import { cmSmartSearchFilterDict } from '../smart-search/cmSmartSearchFilterDict';
import { takeCmScheduleEventProblemFilterDict } from '../smart-search/takeCmScheduleEventProblemFilterDict';
import { takeReadableSmartSearchFilterKeys } from '../smart-search/takeReadableSmartSearchFilterKeys';
import { takeCmSchEvComws } from './takeCmSchEvComws';

export const takeCmSchEvComProblems = async (
  schId: SchId,
  dayi: ScheduleWidgetDayi,
  eventMi: ScheduleWidgetDayEventMi,
  auth: LocalSokiAuth | nil,
  langi: Langi | nil,
) => {
  const problems: CmSchEvComProblems = {};

  const readableKeys = await takeReadableSmartSearchFilterKeys(cmSmartSearchErrorPriorityKeys, auth?.login);
  if (!readableKeys.length) return problems;

  const comws = await takeCmSchEvComws(schId, dayi, eventMi);
  if (!comws.length) return problems;

  const readableKeySet = new Set(readableKeys);
  const problemFilterDict = await takeCmScheduleEventProblemFilterDict(cmSmartSearchErrorPriorityKeys);

  for (const comw of comws) {
    const matchedKeySet = new Set(problemFilterDict[comw] ?? []);
    const topKey = cmSmartSearchErrorPriorityKeys.find(key => readableKeySet.has(key) && matchedKeySet.has(key));
    if (!topKey) continue;

    problems[comw] = {
      titles: [translateBackTexts(langi ?? undefined, topKey)],
      tab: cmSmartSearchFilterDict[topKey]?.tab ?? CmEditorComTab.Watch,
    };
  }

  return problems;
};
