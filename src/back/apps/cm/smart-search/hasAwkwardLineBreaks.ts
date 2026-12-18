import { CmCom } from 'shared/const/cm/Com';
import { takeCmComNewlinerLineSets } from 'shared/utils/cm/com/takeCmComNewlinerLineSets.utils';
import { hasAwkwardLineBreakPiece } from './hasAwkwardLineBreakPiece.utils';
import { nlSmallWords } from './nlSmallWords';

const nlSmallWordsSet = new Set(nlSmallWords);

export const hasAwkwardLineBreaks = (com: CmCom) => {
  const nameSpacei = com.top.nl?.[1] != null ? 1 : 0;
  const expandLines = com.makeExpandLines(null);
  const lineSets = takeCmComNewlinerLineSets(com, [nameSpacei], expandLines, com.makeExpandLines(undefined));

  return expandLines.some(expandLine => {
    const { ord, line } = expandLine;
    if (ord.isChBlock()) return false;

    const resolvedSets = lineSets.get(expandLine);
    if (!resolvedSets) throw 'Newliner line sets are missing';

    return hasAwkwardLineBreakPiece(line.split(' '), resolvedSets.currentSet, nlSmallWordsSet);
  });
};
