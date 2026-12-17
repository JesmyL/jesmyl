import { CmComOrderWid } from 'shared/api';

export const parseCmComTextReplacementOrderWids = (value: string): Map<CmComOrderWid, number> => {
  const wids = new Map<CmComOrderWid, number>();

  for (const part of value.split(';')) {
    if (!part) throw part;

    const separatorIndex = part.indexOf(':');
    const widPart = separatorIndex < 0 ? part : part.slice(0, separatorIndex);
    const lastIndexPart = separatorIndex < 0 ? null : part.slice(separatorIndex + 1);
    const wid = Number(widPart);

    if (!widPart || !Number.isFinite(wid)) throw part;

    let lastIndex = 0;
    if (lastIndexPart !== null) {
      if (!/^\d+$/.test(lastIndexPart)) throw part;
      lastIndex = Number(lastIndexPart);
      if (!Number.isSafeInteger(lastIndex)) throw part;
    }

    wids.set(wid as CmComOrderWid, lastIndex);
  }

  return wids;
};
