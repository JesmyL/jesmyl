import { LocaleGroupKey } from 'shared/model/+locale/_LocaleGroupKey';

/** Словарь задаёт пороги получения словарей по группам; locConf отдаётся клиентам с версии 1382 (строго выше текущей релизной 1381), ниже — легаси-методы. */
export const localeGroupMinVersions: { [K in LocaleGroupKey]: number } = {
  [LocaleGroupKey.Base]: 1377,
  [LocaleGroupKey.Editor]: 1377,
  [LocaleGroupKey.Top]: 1377,
  [LocaleGroupKey.Dyn]: 1377,
  [LocaleGroupKey.Remote]: 1381,
};

export const locConfLocaleMinVersion = 1382;
