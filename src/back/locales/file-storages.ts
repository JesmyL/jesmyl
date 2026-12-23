import { Langi } from 'shared/api';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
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

export const langLocaleDynamicFileStoragesLazy = takeLangLocaleFileStorages('/locales/dynamic', 'динамических', log, [
  localeDynamicRu,
  localeDynamicUa,
  localeDynamicKz,
  localeDynamicEn,
]);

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
