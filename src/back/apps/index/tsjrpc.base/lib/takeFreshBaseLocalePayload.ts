import { langLocaleBaseFileStoragesLazy } from 'back/locales/file-storages';
import { Langi } from 'shared/api';

export const takeFreshBaseLocalePayload = (langi: Langi, baseMod: number, isLangiChanged = false) => {
  const baseFileStorage = langLocaleBaseFileStoragesLazy()[langi];
  const mod = baseFileStorage.fileModifiedAt();

  if (mod > baseMod || isLangiChanged) return { base: baseFileStorage.getValue(), mod };

  return null;
};
