import { cmComWidNumberDictAtom } from '$cm/entities/index';
import { CmComWid } from 'shared/api';
import { takeCorrectComNumber } from 'shared/utils/cm/com/takeCorrectComNumber';
import { lazyInit } from 'shared/utils/lazyInit';
import { cmIDB } from './cmIDB';

export const refreshCmComwNumberDict = async () => {
  const [coms, hiddenComs] = await Promise.all([cmIDB.tb.coms.toArray(), cmIDB.db.hiddenComs.toArray()]);
  const comwNumberDict: PRecord<CmComWid, { i: number; n: string }> = {};

  coms.forEach((com, i) => (comwNumberDict[com.w] = { i: takeCorrectComNumber(i + 1), n: com.n }));
  hiddenComs.forEach((com, i) => (comwNumberDict[com.w] = { i: i + 1, n: com.n }));

  cmComWidNumberDictAtom.set(comwNumberDict);
};

export const cmComwListLazyInit = lazyInit(() => {
  void refreshCmComwNumberDict();
});
