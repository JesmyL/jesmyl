import { CmCom } from 'shared/const/cm/Com';
import { hasAwkwardLineBreakPiece } from './hasAwkwardLineBreakPiece.utils';
import { nlSmallWords } from './nlSmallWords';

const nlSmallWordsSet = new Set(nlSmallWords);

export const hasAwkwardLineBreaks = (com: CmCom) => {
  const holder = com.newlinerSetHolder;
  com.newlinerSetHolder = {};

  try {
    const nameSpacei = com.top.nl?.[1] != null ? 1 : 0;

    return com.makeExpandLines(null).some(({ ord, line, linei, repeati }) => {
      if (ord.isChBlock()) return false;

      const { currentSet } = ord.makeNewlinerSets([nameSpacei], line, linei, repeati);

      return hasAwkwardLineBreakPiece(line.split(' '), currentSet, nlSmallWordsSet);
    });
  } finally {
    com.newlinerSetHolder = holder;
  }
};
