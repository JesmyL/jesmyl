import { cmEditComOrderClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { CmComOrderWid } from 'shared/api';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { useState } from 'react';
import {
  cmEditorComTabFiredLineKeys,
  isCmEditorComTabLinePositionsEqual,
  takeCmEditorComTabLinePendingAdded,
  takeCmEditorComTabLinePendingRemoved,
  takeCmEditorComTabLineSendRemoved,
} from './useUpdateLinePositions.utils';
const timeouts: PRecord<`${CmComOrderWid}/${number}`, TimeOut> = {};

export const useCmEditorComTabUpdateLinePositions = () => {
  const [positionsOnSend, setPositionsOnSend] = useState<PRecord<`${CmComOrderWid}/${number}`, number[]>>({});
  const [linesOnUpdateSet, setLinesOnUpdateSet] = useState<PRecord<CmComOrderWid, Set<number>>>({});
  const updateLinePositions = (ord: CmComOrder, linei: number, pos: number) => {
    const key = `${ord.wid}/${linei}` as const;
    const line = [...(positionsOnSend[key] ?? ord.positions?.[linei] ?? [])];
    if (line.includes(pos)) line.splice(line.indexOf(pos), 1);
    else line.push(pos);
    line.sort((a, b) => a - b);

    if (isCmEditorComTabLinePositionsEqual(line, ord.positions?.[linei]) && !cmEditorComTabFiredLineKeys.has(key)) {
      clearTimeout(timeouts[key]);
      delete timeouts[key];
      setPositionsOnSend(prev => takeCmEditorComTabLineSendRemoved(prev, key));
      setLinesOnUpdateSet(prev => takeCmEditorComTabLinePendingRemoved(prev, ord.wid, linei));
      return;
    }

    setPositionsOnSend(prev => ({ ...prev, [key]: line }));
    setLinesOnUpdateSet(prev => takeCmEditorComTabLinePendingAdded(prev, ord.wid, linei));
    const textLines = (ord.text || '').split('\n');

    clearTimeout(timeouts[key]);
    timeouts[key] = setTimeout(async () => {
      cmEditorComTabFiredLineKeys.add(key);
      await cmEditComOrderClientTsjrpcMethods
        .setPositionsLine({ comw: ord.com.wid, ordw: ord.wid, linei, line, lineChangesText: textLines[linei] })
        .catch(() => {});
      delete timeouts[key];
      cmEditorComTabFiredLineKeys.delete(key);
      setPositionsOnSend(prev => takeCmEditorComTabLineSendRemoved(prev, key));
      setLinesOnUpdateSet(prev => takeCmEditorComTabLinePendingRemoved(prev, ord.wid, linei));
    }, 5000);
  };

  return { updateLinePositions, ordLinePositionsOnSend: positionsOnSend, linesOnUpdateSet };
};
