import { CmComOrderWid } from 'shared/api';

export const parseCmComTextReplacementOrderWids = (value: string): Set<CmComOrderWid> => {
  const wids = new Set<CmComOrderWid>();

  for (const part of value.split(';')) {
    const wid = Number(part);

    if (!part || !Number.isFinite(wid)) throw part;

    wids.add(wid as CmComOrderWid);
  }

  return wids;
};
