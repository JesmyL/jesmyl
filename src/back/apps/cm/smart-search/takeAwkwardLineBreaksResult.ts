import { CmComWid, IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { objectLength } from 'shared/utils/object.utils';
import { CmSmartSearchFilterResult } from './cmSmartSearchFilter.model';
import { hasAwkwardLineBreaks } from './hasAwkwardLineBreaks';

export const takeAwkwardLineBreaksResult = (comRows: IExportableCom[]): CmSmartSearchFilterResult => {
  const comws: CmComWid[] = [];
  const query: PRecord<CmComWid, string> = {};

  comRows.forEach(comRow => {
    try {
      const com = new CmCom(comRow, null, null, Bool.False);
      if (!hasAwkwardLineBreaks(com)) return;

      const nameSpacei = com.top.nl?.[1] != null ? 1 : 0;
      comws.push(com.wid);
      query[com.wid] = `nl=${nameSpacei}`;
    } catch (_error) {
      return;
    }
  });

  return objectLength(query) ? { comws, query } : { comws };
};
