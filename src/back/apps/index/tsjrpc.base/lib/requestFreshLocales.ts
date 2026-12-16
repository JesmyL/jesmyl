import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoGeneralAllAccess } from 'back/complect/throwIfNoUserAccessRight';
import {
  langLocaleDynamicFileStoragesLazy,
  langLocaleEditorFileStoragesLazy,
  langLocaleTopFileStoragesLazy,
} from 'back/locales/file-storages';
import { Langi } from 'shared/api';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { LocaleGroupKey } from 'shared/model/+locale/_LocaleGroupKey';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { indexServerTsjrpcShareMethods } from '../../tsjrpc.methods';
import { localeGroupMinVersions, locConfLocaleMinVersion } from './locale-version-blockers';
import { throwIfNoEditorLocaleAccess } from './requestFreshes';
import { takeFreshBaseLocalePayload } from './takeFreshBaseLocalePayload';

const langis = [Langi.Ru, Langi.Ua, Langi.Kz, Langi.En] as const;

export const indexTSJRPCBaseRequestFreshLocales = {
  requestFreshLocales: async ({ mods }, { client, auth, visitInfo }) => {
    if (!client || !visitInfo) return;
    // запрос без mods (старые клиенты) словарей не получает вовсе
    if (!mods) return;

    const langi = visitInfo.langi ?? Langi.Ru;
    const langiChanged = checkIsNotNil(visitInfo.prevLangi) && visitInfo.prevLangi !== visitInfo.langi;
    const useLocConf = visitInfo.version >= locConfLocaleMinVersion;
    const basePayload = takeFreshBaseLocalePayload(langi, mods.base ?? 0, langiChanged);

    if (useLocConf && visitInfo.version >= localeGroupMinVersions[LocaleGroupKey.Base] && basePayload)
      indexServerTsjrpcShareMethods.locConf(
        { key: LocaleGroupKey.Base, value: basePayload.base, mod: basePayload.mod, langi },
        client,
      );

    if (useLocConf && visitInfo.version >= localeGroupMinVersions[LocaleGroupKey.Dyn]) {
      const dynStorage = await langLocaleDynamicFileStoragesLazy();

      for (const dynLangi of langis) {
        const dynMod = dynStorage.getItemModTime(dynLangi);
        const item = dynStorage.getItem(dynLangi);

        if (dynMod == null || item == null || dynMod <= (mods.dyn?.[dynLangi] ?? 0)) continue;

        indexServerTsjrpcShareMethods.locConf(
          { key: LocaleGroupKey.Dyn, value: item, mod: dynMod, langi: dynLangi },
          client,
        );
      }
    }

    try {
      await throwIfNoEditorLocaleAccess(auth);

      if (useLocConf && visitInfo.version >= localeGroupMinVersions[LocaleGroupKey.Editor]) {
        const editorFileStorage = langLocaleEditorFileStoragesLazy()[langi];
        const editorMod = editorFileStorage.fileModifiedAt();

        if (editorMod > (mods.editor ?? 0) || langiChanged)
          indexServerTsjrpcShareMethods.locConf(
            { key: LocaleGroupKey.Editor, value: editorFileStorage.getValue(), mod: editorMod, langi },
            client,
          );
      }
    } catch {
      // Фронт без права на редактирование не получает словарь редактора.
    }

    if (useLocConf && visitInfo.version >= localeGroupMinVersions[LocaleGroupKey.Top]) {
      try {
        const login = auth?.login;
        if (!login) return;
        await throwIfNoGeneralAllAccess(login);

        const topFileStorage = langLocaleTopFileStoragesLazy()[langi];
        const topMod = topFileStorage.fileModifiedAt();

        if (topMod > (mods.top ?? 0) || langiChanged)
          indexServerTsjrpcShareMethods.locConf(
            { key: LocaleGroupKey.Top, value: topFileStorage.getValue(), mod: topMod, langi },
            client,
          );
      } catch {
        return;
      }
    }
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
