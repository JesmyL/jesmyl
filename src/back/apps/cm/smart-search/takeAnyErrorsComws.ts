import { CmComWid } from 'shared/api';
import { translateBackTexts } from 'back/locales/back';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';
import { objectLength } from 'shared/utils/object.utils';
import { cmSmartSearchErrorPriorityKeys } from './cmSmartSearchFilterOrder';
import { cmSmartSearchFilterDict } from './cmSmartSearchFilterDict';
import { CmSmartSearchFilterAction } from './cmSmartSearchFilter.model';
import { takeAnyErrorsKeyComws } from './takeAnyErrorsKeyComws';
import { takeReadableSmartSearchFilterKeys } from './takeReadableSmartSearchFilterKeys';

export const takeAnyErrorsComws: CmSmartSearchFilterAction = async (visitInfo, login) => {
  const readableKeySet = new Set(await takeReadableSmartSearchFilterKeys(cmSmartSearchErrorPriorityKeys, login));
  const comwSet = new Set<CmComWid>();
  const error: PRecord<CmComWid, string> = {};
  const tabs: PRecord<CmComWid, CmEditorComTab> = {};

  for (const key of cmSmartSearchErrorPriorityKeys) {
    if (!readableKeySet.has(key)) continue;

    const comws = await takeAnyErrorsKeyComws(key, visitInfo);
    const title = translateBackTexts(visitInfo?.langi, key);
    const tab = cmSmartSearchFilterDict[key]?.tab ?? CmEditorComTab.Watch;

    comws.forEach(comw => {
      comwSet.add(comw);
      if (error[comw] != null) return;
      error[comw] = title;
      tabs[comw] = tab;
    });
  }

  const comws = [...comwSet].sort((a, b) => a - b);
  if (!objectLength(error)) return { comws };

  return { comws, error, tabs };
};
