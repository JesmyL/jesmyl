import { DirStorage } from 'back/complect/DirStorage';
import { Langi } from 'shared/api';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { extractNumber } from 'shared/utils';
import { checkIsEq } from 'shared/utils/checkIsEq';
import { lazyInit } from 'shared/utils/lazyInit';
import { objectEntries } from 'shared/utils/object.utils';
import { localeBaseEn } from './base/en';
import { localeBaseKz } from './base/kz';
import { localeBaseRu } from './base/ru';
import { localeBaseUa } from './base/ua';
import { localeDynamicEn } from './dynamic/en';
import { localeDynamicKz } from './dynamic/kz';
import { localeDynamicRu } from './dynamic/ru';
import { localeDynamicUa } from './dynamic/ua';
import { localeEditorEn } from './editor/en';
import { localeEditorKz } from './editor/kz';
import { localeEditorRu } from './editor/ru';
import { localeEditorUa } from './editor/ua';
import { takeLangLocaleFileStorages } from './file-storages.factory';
import { localeRemoteEn } from './remote/en';
import { localeRemoteKz } from './remote/kz';
import { localeRemoteRu } from './remote/ru';
import { localeRemoteUa } from './remote/ua';
import { localeTopEn } from './top/en';
import { localeTopKz } from './top/kz';
import { localeTopRu } from './top/ru';
import { localeTopUa } from './top/ua';

/** Логирует смену набора переводов для указанного языка. */
const log = (scope: string, langi: SKey<Langi>) =>
  console.info(`Изменён набор ${scope} переводов - ${localeDynamicRu[DynLocaleKey.Lang][langi]}`);

export const langLocaleDynamicFileStoragesLazy = lazyInit(async () => {
  const langLocaleDynamicDict: { [L in Langi]: LocaleDynamic<L> } = {
    [Langi.Ru]: localeDynamicRu,
    [Langi.Ua]: localeDynamicUa,
    [Langi.Kz]: localeDynamicKz,
    [Langi.En]: localeDynamicEn,
  };

  const dirStorage = new DirStorage<LocaleDynamic<Langi>, Langi, DynLocaleKey.Langi>({
    dirPath: `/locales/dynamic/`,
    idKey: DynLocaleKey.Langi,
    makeNewItem: () => ({}) as LocaleDynamic<Langi>,
  });

  for (const [langiStr, config] of objectEntries(langLocaleDynamicDict)) {
    const langi = extractNumber(langiStr);
    const savedConfig = await dirStorage.getOrCreateItem(langi, () => ({}) as never, langi);

    if (!checkIsEq(savedConfig, config)) {
      log('динамических', langi);
      dirStorage.saveItem(langi, config);
    }
  }

  return dirStorage;
});

export const langLocaleBaseFileStoragesLazy = takeLangLocaleFileStorages('/locales/base', 'базовых', log, [
  localeBaseRu,
  localeBaseUa,
  localeBaseKz,
  localeBaseEn,
]);

export const langLocaleRemoteFileStoragesLazy = takeLangLocaleFileStorages('/locales/remote', 'удалённых', log, [
  localeRemoteRu,
  localeRemoteUa,
  localeRemoteKz,
  localeRemoteEn,
]);

export const langLocaleEditorFileStoragesLazy = takeLangLocaleFileStorages('/locales/editor', 'редакторских', log, [
  localeEditorRu,
  localeEditorUa,
  localeEditorKz,
  localeEditorEn,
]);

export const langLocaleTopFileStoragesLazy = takeLangLocaleFileStorages('/locales/top', 'TOP', log, [
  localeTopRu,
  localeTopUa,
  localeTopKz,
  localeTopEn,
]);
