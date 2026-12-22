import { CmComWid } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { cmScheduleEventProblemFilterKeys } from './cmScheduleEventProblemFilterKeys';
import { cmSmartSearchFilterDict } from './cmSmartSearchFilterDict';
import { takeTextReplacementErrorsComws } from './takeTextReplacementErrorsComws';

export const takeCmScheduleEventProblemFilterDict = async (
  keys: BackLocaleKey[] = cmScheduleEventProblemFilterKeys,
) => {
  const problemFilterDict: PRecord<CmComWid, BackLocaleKey[]> = {};

  for (const key of keys) {
    const entry = cmSmartSearchFilterDict[key];
    if (!entry) throw 'Smart search filter entry is missing';

    const comws =
      key === BackLocaleKey.CmSmartSearchTextReplacements
        ? await takeTextReplacementErrorsComws()
        : (await entry.action(null)).comws;

    comws.forEach(comw => (problemFilterDict[comw] ??= []).push(key));
  }

  return problemFilterDict;
};
