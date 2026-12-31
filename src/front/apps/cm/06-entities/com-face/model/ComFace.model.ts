import { ReactNode } from 'react';
import { CmComWid, IExportableCom } from 'shared/api';

// Перечисление взаимоисключающих вариантов хвоста-действия строки списка композиций: набор меток, кнопки кэша либо ничего.
export const enum CmComFaceActionVariant {
  Nothing,
  FavouriteButtons,
  CacheButtons,
}

export interface CmComFaceInheritProps {
  /**
   * Хвост строки-действие: либо функция действия, либо вариант CmComFaceActionVariant; одновременно можно задать только одно.
   * Если не передан — по умолчанию рендерится метка избранного.
   */
  comAction?: CmComFaceActionVariant | ((com: IExportableCom, comi: number) => ReactNode);
  /** Нижняя подпись строки (некликабельная). */
  comSubtitle?: (com: IExportableCom, comi: number) => ReactNode;
  /** The com the caller plays: the player page's current com is not necessarily the last opened one. */
  currentComw?: CmComWid | nil;
  isPutCcomFaceOff?: boolean;
}
