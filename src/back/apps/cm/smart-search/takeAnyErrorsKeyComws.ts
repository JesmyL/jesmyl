import { SokiVisit } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { cmSmartSearchFilterDict } from './cmSmartSearchFilterDict';
import { takeTextReplacementErrorsComws } from './takeTextReplacementErrorsComws';

export const takeAnyErrorsKeyComws = async (key: BackLocaleKey, visitInfo: SokiVisit | nil) => {
  if (key === BackLocaleKey.CmSmartSearchTextReplacements) return takeTextReplacementErrorsComws();

  const entry = cmSmartSearchFilterDict[key];
  if (!entry) throw 'Smart search filter entry is missing';

  return (await entry.action(visitInfo)).comws;
};
