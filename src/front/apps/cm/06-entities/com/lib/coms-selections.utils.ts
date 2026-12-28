import { CmComWid, IExportableCom } from 'shared/api';
import { cmDefaultCom } from 'shared/const/cm/def.com';
import { itNNull } from 'shared/utils';

export const takeCmComIComList = (
  comwsList: CmComWid[] | nil,
  icoms: IExportableCom[],
  hiddenIcoms?: IExportableCom[] | nil,
  shouldTakeUnknownComs = true,
): IExportableCom[] => {
  const comwIndexDict = {} as Record<CmComWid, number>;
  const unknownComwSet = new Set<CmComWid>(comwsList);
  const coms = [...icoms];
  const foundComws = new Set<CmComWid>(icoms.map(com => com.w));

  hiddenIcoms?.forEach(com => {
    if (foundComws.has(com.w)) return;
    foundComws.add(com.w);
    coms.push(com);
  });

  if (comwsList) {
    comwsList.forEach((comw, comwi) => (comwIndexDict[comw] = comwi));
    coms.forEach(com => unknownComwSet.delete(com.w));
  } else {
    coms.forEach((com, comwi) => {
      comwIndexDict[com.w] = comwi;
      unknownComwSet.delete(com.w);
    });
  }

  const unknownComs = shouldTakeUnknownComs
    ? (comwsList
        ?.map((comw): IExportableCom | null => (unknownComwSet.has(comw) ? cmDefaultCom(comw) : null))
        .filter(itNNull) ?? [])
    : [];

  return coms.concat(unknownComs).sort((a, b) => comwIndexDict[a.w] - comwIndexDict[b.w]);
};
