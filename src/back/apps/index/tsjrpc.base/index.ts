import { backLocaleError, backLocalePayload, translateBackTexts } from 'back/locales/back';
import { translateBaseTexts } from 'back/locales/base';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { cmShareServerTsjrpcMethods } from 'back/apps/cm/tsjrpc.shares';
import { makeTwiceKnownName } from 'back/complect/makeTwiceKnownName';
import { hostRootDir } from 'back/envJson';
import {
  langLocaleBaseFileStoragesLazy,
  langLocaleDynamicFileStoragesLazy,
  langLocaleEditorFileStoragesLazy,
} from 'back/locales/file-storages';
import { PostJRPCMessageScope } from 'back/dash/model';
import { supportTelegramAuthorizations } from 'back/sides/telegram-bot/prod/authorize';
import { TsjrpcBaseServer } from 'back/tsjrpc.base.server';
import { exec } from 'child_process';
import { escapeRegExpSymbols, makeRegExp } from 'regexpert';
import { Langi } from 'shared/api';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { constantsConfigurator } from 'shared/const/cm/constants.def';
import { LocaleGroupKey } from 'shared/model/+locale/_LocaleGroupKey';
import { emojiList } from 'shared/const/emojiList';
import { howMillisecondsInHour } from 'shared/const/ms';
import { randomItem } from 'shared/randoms';
import { forEachObjectEntries, objectKeys } from 'shared/utils/object.utils';
import { textToUpperCase } from 'shared/utils/string.utils';
import {
  appVersionFileStore,
  appVersionReleasesFileStore,
  indexStameskaIconsFileStore,
  nounsFileStorage,
  pronounsFileStorage,
  valuesFileStore,
} from '../file-stores';
import { schGeneralTsjrpcBaseServer } from '../schedules/base-tsjrpc/general.tsjrpc.base';
import { constantsConfigFileStore } from '../schedules/file-stores';
import { textTransferTsjrpcServer } from '../text-transfer.tsjrpc';
import { indexServerTsjrpcShareMethods } from '../tsjrpc.methods';
import { accessRightsMinVersion } from './lib/access-rights-version-blockers';
import { indexTSJRPCBaseAddNewAccessRole } from './lib/addNewAccessRole';
import { indexTSJRPCBaseAccessRightDicts } from './lib/getAccessRightDicts';
import { indexTSJRPCBaseGetIconExistsPacks } from './lib/getIconExistsPacks';
import { localeGroupMinVersions } from './lib/locale-version-blockers';
import { indexAuthByTgUser } from './lib/makeAuthFromUser';
import { indexTSJRPCBaseOtherFooterIcons } from './lib/otherFooterIcons';
import { otpTSJRPCMethods } from './lib/otp.methods';
import { indexPushMethods } from './lib/push.methods';
import { indexTSJRPCBaseRequestFreshLocales } from './lib/requestFreshLocales';
import { indexTSJRPCBaseRequestFreshRemoteLocales } from './lib/requestFreshRemoteLocales';
import { indexTSJRPCBaseRequestFreshes, throwIfNoEditorLocaleAccess } from './lib/requestFreshes';
import { indexTSJRPCBaseRequestMyAccessRights } from './lib/requestMyAccessRights';
import { indexTSJRPCBaseUpdateRoleAccessRight } from './lib/updateRoleAccessRight';
import { indexTSJRPCBaseUpdateUserAccessRight } from './lib/updateUserAccessRight';
import { indexTSJRPCBaseUpdateUserAccessRole } from './lib/updateUserAccessRole';
import { indexTSJRPCBaseUpdateUserSchEvProblemPush } from './lib/updateUserSchEvProblemPush';
import { indexTSJRPCBaseReportFrontError } from './lib/reportFrontError.methods';

const deviceIdPostfixSymbols = '!@#$%^&*;.,?/|\\+=-'.split('');

appVersionFileStore.watchFile(value => {
  console.info(`Version upgrade: ${value.num}`);

  const releases = appVersionReleasesFileStore.getValue();
  const date = new Date(Date.now() + 3 * howMillisecondsInHour).toISOString().slice(0, 10);
  appVersionReleasesFileStore.setValue({ ...releases, [date]: Math.max(releases[date] ?? 0, value.num) });

  const command = `chmod +x ${hostRootDir}/assets/`;

  setTimeout(() => {
    console.info(command);

    exec(command, (error, stdout, stderr) => {
      const log = `${command}\n\n${JSON.stringify({ error, stdout, stderr }, null, ' ')}`;
      if (error) console.error(log);
      else console.info(log);
    });
  }, 2000);
});

export const indexServerTsjrpcBase = new (class Index extends TsjrpcBaseServer<IndexTsjrpcModel> {
  constructor() {
    super({
      scope: 'Index',
      beforeEachTools: {
        getIndexValues: { minVersion: 0 },
        getFreshAppVersion: { minVersion: 0 },
        getFreshAppVersion_1: { minVersion: 0 },
        getDeviceId: { minVersion: 0 },
        updateUserAccessRight_1: { minVersion: accessRightsMinVersion },
        updateRoleAccessRight_1: { minVersion: accessRightsMinVersion },
        updateUserAccessRole_1: { minVersion: accessRightsMinVersion },
        addNewAccessRole_1: { minVersion: accessRightsMinVersion },
        getAccessRightTitles_1: { minVersion: accessRightsMinVersion },
        getUserInfoDict_1: { minVersion: accessRightsMinVersion },
        getRoleUnfoDict_1: { minVersion: accessRightsMinVersion },
        requestMyAccessRights: { minVersion: accessRightsMinVersion },
      },
      methods: {
        ...otpTSJRPCMethods,
        ...indexPushMethods,
        ...indexTSJRPCBaseUpdateUserAccessRight,
        ...indexTSJRPCBaseUpdateRoleAccessRight,
        ...indexTSJRPCBaseUpdateUserAccessRole,
        ...indexTSJRPCBaseUpdateUserSchEvProblemPush,
        ...indexTSJRPCBaseAddNewAccessRole,
        ...indexTSJRPCBaseAccessRightDicts,
        ...indexTSJRPCBaseRequestFreshes,
        ...indexTSJRPCBaseRequestFreshLocales,
        ...indexTSJRPCBaseRequestFreshRemoteLocales,
        ...indexTSJRPCBaseRequestMyAccessRights,
        ...indexTSJRPCBaseGetIconExistsPacks,
        ...indexTSJRPCBaseOtherFooterIcons,
        ...indexTSJRPCBaseReportFrontError,

        getDeviceId: async () => {
          const deviceId =
            makeTwiceKnownName().replace(makeRegExp('/ /g'), '_') +
            '_' +
            Array(5)
              .fill(0)
              .map(() => randomItem(deviceIdPostfixSymbols))
              .join('');

          return {
            value: deviceId as never,
            description: backLocaleError(BackLocaleKey.DashRequestDeviceId, { d: deviceId }),
            logScope: PostJRPCMessageScope.Support,
          };
        },

        getDeviceEmoji: async () => {
          const value = randomItem(emojiList);

          return {
            value,
            description: backLocaleError(BackLocaleKey.DashRequestDeviceEmoji, { e: value }),
            logScope: PostJRPCMessageScope.Support,
          };
        },

        authMeByTelegramNativeButton: indexAuthByTgUser(BackLocaleKey.DashAuthViaTgNativeButton),
        authMeByTelegramMiniButton: indexAuthByTgUser(BackLocaleKey.DashAuthViaTgMiniButton),
        authMeByTelegramInScheduleDay: indexAuthByTgUser(BackLocaleKey.DashAuthInScheduleDay),

        authMeByTelegramBotNumber: async ({ secretNumber }, tool) => {
          const user = supportTelegramAuthorizations[secretNumber]?.().from;

          if (user == null) throw backLocaleError(BackLocaleKey.AuthCodeIncorrect);

          return await indexAuthByTgUser(BackLocaleKey.DashAuthViaTgCode)({ user }, tool);
        },

        getFreshAppVersion: async () => ({ value: appVersionFileStore.getValue().num }),

        getFreshAppVersion_1: async (_, { visitInfo }) => {
          const num = appVersionFileStore.getValue().num;
          const text = translateBaseTexts(visitInfo?.langi, BaseLocaleKey.NewVersionAvailable, { v: num });

          return {
            value: {
              num,
              text,
              action: translateBaseTexts(visitInfo?.langi, BaseLocaleKey.Update),
            },
          };
        },
        getIndexValues: async () => ({ value: valuesFileStore.getValue() }),

        getIconPack: async ({ icon }) => ({ value: { pack: indexStameskaIconsFileStore.getValue()[icon] } }),

        getNounPron: args => {
          const allNouns = objectKeys(nounsFileStorage.getValue().words);
          const allProns = objectKeys(pronounsFileStorage.getValue().words);
          const e$e: Record<string, string> = { е: '[её]', ё: '[её]', Е: '[её]', Ё: '[её]' };
          let nouns: string[] | und = undefined;
          let prons: string[] | und = undefined;

          if (args.noun && args.noun.length > 2) {
            const reg = makeRegExp(
              `/${args.noun
                .split('')
                .map(letter => e$e[letter] ?? escapeRegExpSymbols(letter))
                .join('.*?')}/i`,
            );
            nouns = allNouns
              .filter(key => key.match(reg))
              .sort((a, b) => a.length - b.length || a.localeCompare(b))
              .slice(0, 10)
              .map(textToUpperCase);
          }

          if (args.pron && args.pron.length > 2) {
            const reg = makeRegExp(
              `/${args.pron
                .split('')
                .map(letter => e$e[letter] ?? escapeRegExpSymbols(letter))
                .join('.*?')}/i`,
            );
            prons = allProns
              .filter(key => key.match(reg))
              .sort((a, b) => a.length - b.length || a.localeCompare(b))
              .slice(0, 10)
              .map(textToUpperCase);
          }

          return { value: { nouns, prons, result: makeTwiceKnownName(' ', args.pron, args.noun, false) } };
        },

        writeNounPron: ({ noun, pron, level }) => {
          if (noun) {
            const { words } = nounsFileStorage.getValue();
            delete words[''];
            words[noun] = level || 1;
            words[''] = 0;

            nounsFileStorage.saveValue();
          }
          if (pron) {
            if (!pron.endsWith('й') && !pron.endsWith('йся'))
              throw backLocaleError(BackLocaleKey.AdjectiveEndingInvalid);

            const { words } = pronounsFileStorage.getValue();
            delete words[''];
            words[pron] = level || 1;
            words[''] = 0;

            pronounsFileStorage.saveValue();
          }
        },

        updateConstConfig: async ({ config }) => {
          const prevConfig = constantsConfigFileStore.getValue();
          const newConfig = { ...config };
          const updates: ({ title: BaseLocaleKey } | { unknownKey: string })[] = [];
          const was: Record<string, unknown> = {};
          const newValues: Record<string, unknown> = {};

          forEachObjectEntries(newConfig, (key, value) => {
            const configuration = constantsConfigurator[key];

            if (configuration == null) {
              delete newConfig[key];
              updates.push({ unknownKey: key });
              was[key] = prevConfig[key];
              newValues[key] = null;
              return;
            }

            const checkedValue = (newConfig[key] = configuration.checked(value) as never);

            updates.push({ title: configuration.title });
            was[key] = prevConfig[key];
            newValues[key] = checkedValue;
          });

          constantsConfigFileStore.setValue({ ...prevConfig, ...newConfig });

          try {
            await cmShareServerTsjrpcMethods.refreshConstConfig(
              { config: newConfig, mod: constantsConfigFileStore.fileModifiedAt() },
              null,
            );
          } catch {
            //
          }

          await indexServerTsjrpcShareMethods.constConfig(
            { config: newConfig, mod: constantsConfigFileStore.fileModifiedAt() },
            null,
          );

          return {
            description: backLocalePayload(langi =>
              translateBackTexts(langi, BackLocaleKey.DashConstantsUpdated, {
                l: updates
                  .map(update =>
                    'title' in update
                      ? translateBaseTexts(langi, update.title)
                      : translateBackTexts(langi, BackLocaleKey.DashUnknownConfigKey, { k: update.unknownKey }),
                  )
                  .join('\n'),
              }),
            ),
            was,
            new: newValues,
          };
        },

        reqLocaleBaseConfig: (_, { visitInfo, client }) => {
          if (!visitInfo || visitInfo.version < localeGroupMinVersions[LocaleGroupKey.Base]) return;

          const baseFileStorage = langLocaleBaseFileStoragesLazy()[visitInfo.langi ?? Langi.Ru];

          if (!client) throw backLocaleError(BackLocaleKey.ClientNotFound);

          indexServerTsjrpcShareMethods.baseLocConf(
            { base: baseFileStorage.getValue(), mod: baseFileStorage.fileModifiedAt() },
            client,
          );
        },

        reqLocaleEditorConfig: async (_, { auth, visitInfo, client }) => {
          if (!visitInfo || visitInfo.version < localeGroupMinVersions[LocaleGroupKey.Editor]) return;

          await throwIfNoEditorLocaleAccess(auth);

          if (!client) throw backLocaleError(BackLocaleKey.ClientNotFound);

          const editorFileStorage = langLocaleEditorFileStoragesLazy()[visitInfo.langi ?? Langi.Ru];

          indexServerTsjrpcShareMethods.editorLocConf(
            { editor: editorFileStorage.getValue(), mod: editorFileStorage.fileModifiedAt() },
            client,
          );
        },

        reqLocaleDynConfig: async ({ langi }, { client }) => {
          const dynStorage = langLocaleDynamicFileStoragesLazy()[langi];
          const conf = dynStorage.getValue();
          const mod = dynStorage.fileModifiedAt();

          if (!client) throw backLocaleError(BackLocaleKey.ClientNotFound);
          if (!conf || !mod) throw backLocaleError(BackLocaleKey.LangConfigNotFound);

          indexServerTsjrpcShareMethods.dynLocConf({ dyns: [conf], mod }, client);
        },
      },
    });
  }
})();

schGeneralTsjrpcBaseServer.$$register();
textTransferTsjrpcServer.$$register();
