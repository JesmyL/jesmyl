import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNotTopUser } from 'back/complect/throwIfNoUserScopeAccessRight';
import {
  langLocaleDynamicFileStoragesLazy,
  langLocaleEditorFileStoragesLazy,
  langLocaleTopFileStoragesLazy,
} from 'back/locales/file-storages';
import { Langi } from 'shared/api';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { indexServerTsjrpcShareMethods } from '../../tsjrpc.methods';
import { baseLocaleMinVersion, topLocaleMinVersion } from './locale-version-blockers';
import { throwIfNoEditorLocaleAccess } from './requestFreshes';
import { takeFreshBaseLocalePayload } from './takeFreshBaseLocalePayload';

export const indexTSJRPCBaseRequestFreshLocales = {
  requestFreshLocales: async ({ lastModifiedAt }, { client, auth, visitInfo }) => {
    if (!client || !visitInfo || visitInfo.version < baseLocaleMinVersion) return;

    const langi = visitInfo.langi ?? Langi.Ru;
    const langiChanged = checkIsNotNil(visitInfo.prevLangi) && visitInfo.prevLangi !== visitInfo.langi;
    const { items, maxMod } = (await langLocaleDynamicFileStoragesLazy()).getFreshItems(lastModifiedAt);
    const basePayload = takeFreshBaseLocalePayload(langi, lastModifiedAt, langiChanged);

    if (basePayload) indexServerTsjrpcShareMethods.baseLocConf(basePayload, client);

    if (items.length) indexServerTsjrpcShareMethods.dynLocConf({ dyns: items, mod: maxMod }, client);

    try {
      await throwIfNoEditorLocaleAccess(auth);

      const editorFileStorage = langLocaleEditorFileStoragesLazy()[langi];
      const editorMod = editorFileStorage.fileModifiedAt();

      if (editorMod > lastModifiedAt || langiChanged) {
        indexServerTsjrpcShareMethods.editorLocConf({ editor: editorFileStorage.getValue(), mod: editorMod }, client);
      }
    } catch {
      // Фронт без права на редактирование не получает словарь редактора.
    }

    if (visitInfo.version >= topLocaleMinVersion) {
      try {
        const login = auth?.login;
        if (!login) return;
        await throwIfNotTopUser(login);

        const topFileStorage = langLocaleTopFileStoragesLazy()[langi];
        const topMod = topFileStorage.fileModifiedAt();

        if (topMod > lastModifiedAt || langiChanged) {
          indexServerTsjrpcShareMethods.topLocConf({ top: topFileStorage.getValue(), mod: topMod }, client);
        }
      } catch {
        return;
      }
    }
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
