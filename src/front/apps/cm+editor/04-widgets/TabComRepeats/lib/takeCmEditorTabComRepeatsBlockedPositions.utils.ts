import type { EditableComOrder } from '$cm+editor/shared/classes/EditableComOrder';
import { makeRegExp } from 'regexpert';
import { cmComOrderCheckRepeatKeyIsFlag } from 'shared/utils/cm/repeat-keys';

const markEnclosed = (enclosed: Set<string>, counts: number[], start: [number, number], fin: [number, number]) => {
  for (let linei = start[0]; linei <= fin[0]; linei++) {
    const from = linei === start[0] ? start[1] : 0;
    const to = linei === fin[0] ? fin[1] : counts[linei] - 1;
    for (let wordi = from; wordi <= to; wordi++) enclosed.add(`${linei}:${wordi}`);
  }
};

export const takeCmEditorTabComRepeatsBlockedPositions = (ord: EditableComOrder) => {
  const counts = ord.text.split(makeRegExp('/\n/')).map(line => line.split(makeRegExp('/ +/')).length);
  const enclosed = new Set<string>();
  const ends = new Set<string>();
  const lastLinei = counts.length - 1;
  const lastWordi = counts[lastLinei] - 1;

  ord.regions?.forEach(({ startKey, startLinei, startWordi, finLinei, finWordi }) => {
    if (cmComOrderCheckRepeatKeyIsFlag(startKey)) return;
    if (finLinei == null) {
      if (startLinei != null) markEnclosed(enclosed, counts, [startLinei, startWordi ?? 0], [lastLinei, lastWordi]);
      return;
    }
    const endWordi = finWordi ?? counts[finLinei] - 1;
    markEnclosed(enclosed, counts, [startLinei ?? 0, startWordi ?? 0], [finLinei, endWordi]);
    ends.add(`${finLinei}:${endWordi}`);
  });

  ends.forEach(position => enclosed.delete(position));
  return enclosed;
};
