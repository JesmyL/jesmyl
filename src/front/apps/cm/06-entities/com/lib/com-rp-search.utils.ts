import { IExportableCom } from 'shared/api';
import { takeCorrectComNumber } from 'shared/utils/cm/com/takeCorrectComNumber';
import { searchConstants, searchRate } from 'shared/utils/searchRate';
import { CmComTextReplacementSearch } from '../model/com';
import { takeCmComTextReplacementSearchBranch } from './com-rp-search-branches.utils';

export const takeCmComTextReplacementSearchs = (
  coms: IExportableCom[],
  searchWord: string,
  isNumberSearch: boolean,
  rawSearchs: CmComTextReplacementSearch[],
): CmComTextReplacementSearch[] => {
  if (isNumberSearch) return [];

  const maxRawRate = rawSearchs.reduce((max, search) => Math.max(max, search.rate), 0);
  const matchedComws = new Set(rawSearchs.map(search => search.item.w));
  const matches: { rate: number; stagei: number; item: CmComTextReplacementSearch['item'] }[] = [];

  for (let stagei = 0; ; stagei++) {
    const candidates = coms.flatMap(com => {
      if (matchedComws.has(com.w)) return [];
      const branch = takeCmComTextReplacementSearchBranch(com, stagei);

      return branch ? [{ com, branch }] : [];
    });

    if (!candidates.length) break;

    searchRate(
      candidates.map(({ com, branch }) => ({ w: com.w, t: branch.texts })),
      searchWord,
      [['t', searchConstants.INDEX]],
      false,
      takeCorrectComNumber,
    ).forEach(search => {
      matchedComws.add(search.item.w);
      matches.push({ rate: search.rate, stagei, item: search.item });
    });
  }

  const base = matches.reduce((max, match) => Math.max(max, match.rate), maxRawRate) + 1;

  return matches.map(match => ({
    rate: match.rate + base * (match.stagei + 1),
    item: match.item,
  }));
};
