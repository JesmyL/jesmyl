import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { langLocaleRemoteFileStoragesLazy } from 'back/locales/file-storages';
import { Langi } from 'shared/api';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { LocaleGroupKey } from 'shared/model/+locale/_LocaleGroupKey';
import { extractNumber } from 'shared/utils';
import { objectEntries } from 'shared/utils/object.utils';
import { indexServerTsjrpcShareMethods } from '../../tsjrpc.methods';
import { localeGroupMinVersions, locConfLocaleMinVersion } from './locale-version-blockers';
import { takeFreshBaseLocalePayload } from './takeFreshBaseLocalePayload';

export const indexTSJRPCBaseRequestFreshRemoteLocales = {
  requestFreshRemoteLocales: async (args, { client, visitInfo }) => {
    if (!client || !visitInfo) return { value: null };

    if (!('modByLangi' in args)) {
      const { langi, mod } = args;
      const remoteLangi = langi ?? visitInfo.langi ?? Langi.Ru;
      const remoteFileStorage = langLocaleRemoteFileStoragesLazy()[remoteLangi];
      const remoteMod = remoteFileStorage.fileModifiedAt();

      if (remoteMod <= mod) return { value: null };

      return { value: { texts: remoteFileStorage.getValue(), mod: remoteMod } };
    }

    if (
      visitInfo.version >= locConfLocaleMinVersion &&
      visitInfo.version >= localeGroupMinVersions[LocaleGroupKey.Remote]
    ) {
      for (const [langiStr, remoteFileStorage] of objectEntries(langLocaleRemoteFileStoragesLazy())) {
        const langi = extractNumber(langiStr);
        const remoteMod = remoteFileStorage.fileModifiedAt();

        if (remoteMod > (args.modByLangi[langi] ?? 0))
          indexServerTsjrpcShareMethods.locConf(
            { key: LocaleGroupKey.Remote, value: remoteFileStorage.getValue(), mod: remoteMod, langi },
            client,
          );
      }
    }

    return { value: null };
  },

  requestFreshBaseLocalesFor: async ({ langi, lastModifiedAt }, { client, visitInfo }) => {
    if (!client || !visitInfo || visitInfo.version < localeGroupMinVersions[LocaleGroupKey.Base])
      return { value: null };

    return { value: takeFreshBaseLocalePayload(langi, lastModifiedAt) };
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
