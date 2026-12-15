import { CmComOrderWid } from 'shared/api';
import { isCmOrderApplikaturaLineEqual } from 'shared/utils/cm/com/applikatura';

type LineKey = `${CmComOrderWid}/${number}`;
type LineSendMap = PRecord<LineKey, number[]>;
type LinesUpdateMap = PRecord<CmComOrderWid, Set<number>>;

export const cmEditorComTabFiredLineKeys = new Set<LineKey>();

export const isCmEditorComTabLinePositionsEqual = (line: number[], originalLine: number[] | nil) =>
  isCmOrderApplikaturaLineEqual(
    line,
    [...(originalLine ?? [])].sort((a, b) => a - b),
  );

export const takeCmEditorComTabLinePendingAdded = (prev: LinesUpdateMap, ordw: CmComOrderWid, linei: number) => {
  const news = { ...prev };
  news[ordw] ??= new Set();
  news[ordw]?.add(linei);
  return news;
};

export const takeCmEditorComTabLinePendingRemoved = (prev: LinesUpdateMap, ordw: CmComOrderWid, linei: number) => {
  const news = { ...prev };
  news[ordw] ??= new Set();
  news[ordw]?.delete(linei);
  return news;
};

export const takeCmEditorComTabLineSendRemoved = (prev: LineSendMap, key: LineKey) => {
  const linePositions = { ...prev };
  delete linePositions[key];
  return linePositions;
};
