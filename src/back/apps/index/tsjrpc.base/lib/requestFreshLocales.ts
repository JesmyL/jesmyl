import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNotTopUser } from 'back/complect/throwIfNoUserScopeAccessRight';
import {
  langLocaleDynamicFileStoragesLazy,
  langLocaleEditorFileStoragesLazy,
  langLocaleTopFileStoragesLazy,
} from 'back/locales/file-storages';
import { Langi } from 'shared/api';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleGroupKey } from 'shared/model/+locale/_LocaleGroupKey';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { indexServerTsjrpcShareMethods } from '../../tsjrpc.methods';
import { localeGroupMinVersions, locConfLocaleMinVersion } from './locale-version-blockers';
import { throwIfNoEditorLocaleAccess } from './requestFreshes';
import { takeFreshBaseLocalePayload } from './takeFreshBaseLocalePayload';

export const indexTSJRPCBaseRequestFreshLocales = {
  requestFreshLocales: async ({ lastModifiedAt }, { client, auth, visitInfo }) => {
    if (!client || !visitInfo) return;

    const langi = visitInfo.langi ?? Langi.Ru;
    const langiChanged = checkIsNotNil(visitInfo.prevLangi) && visitInfo.prevLangi !== visitInfo.langi;
    const useLocConf = visitInfo.version >= locConfLocaleMinVersion;
    const { items, maxMod, mods } = (await langLocaleDynamicFileStoragesLazy()).getFreshItems(lastModifiedAt);
    const basePayload = takeFreshBaseLocalePayload(langi, lastModifiedAt, langiChanged);

    if (visitInfo.version >= localeGroupMinVersions[LocaleGroupKey.Base] && basePayload) {
      if (useLocConf)
        indexServerTsjrpcShareMethods.locConf(
          { key: LocaleGroupKey.Base, value: basePayload.base, mod: basePayload.mod, langi },
          client,
        );
      else indexServerTsjrpcShareMethods.baseLocConf(basePayload, client);
    }

    if (items.length && visitInfo.version >= localeGroupMinVersions[LocaleGroupKey.Dyn]) {
      if (useLocConf)
        items.forEach((item, index) =>
          indexServerTsjrpcShareMethods.locConf(
            { key: LocaleGroupKey.Dyn, value: item, mod: mods[index], langi: item[DynLocaleKey.Langi] },
            client,
          ),
        );
      else indexServerTsjrpcShareMethods.dynLocConf({ dyns: items, mod: maxMod }, client);
    }

    try {
      await throwIfNoEditorLocaleAccess(auth);

      if (visitInfo.version >= localeGroupMinVersions[LocaleGroupKey.Editor]) {
        const editorFileStorage = langLocaleEditorFileStoragesLazy()[langi];
        const editorMod = editorFileStorage.fileModifiedAt();

        if (editorMod > lastModifiedAt || langiChanged) {
          const editor = editorFileStorage.getValue();

          if (useLocConf)
            indexServerTsjrpcShareMethods.locConf(
              { key: LocaleGroupKey.Editor, value: editor, mod: editorMod, langi },
              client,
            );
          else indexServerTsjrpcShareMethods.editorLocConf({ editor, mod: editorMod }, client);
        }
      }
    } catch {
      // Фронт без права на редактирование не получает словарь редактора.
    }

    if (visitInfo.version >= localeGroupMinVersions[LocaleGroupKey.Top]) {
      try {
        const login = auth?.login;
        if (!login) return;
        await throwIfNotTopUser(login);

        const topFileStorage = langLocaleTopFileStoragesLazy()[langi];
        const topMod = topFileStorage.fileModifiedAt();

        if (topMod > lastModifiedAt || langiChanged) {
          const top = topFileStorage.getValue();

          if (useLocConf)
            indexServerTsjrpcShareMethods.locConf({ key: LocaleGroupKey.Top, value: top, mod: topMod, langi }, client);
          else indexServerTsjrpcShareMethods.topLocConf({ top, mod: topMod }, client);
        }
      } catch {
        return;
      }
    }
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
