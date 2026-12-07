import { defaultQueryClient } from '#basis/config/queryClient';
import { currentLangiAtom } from '#basis/locale';
import { QueryKey } from '#basis/model/QueryKey.model';
import { constantsConfigAtom } from '#basis/state/constantsAtom';
import { otherFooterIconAtom, otherFooterIconNamesAtom } from '#basis/state/otherFooterIconAtom';
import {
  localeGroupsModifiedAtAtom,
  takeBaseLanguageAtom,
  takeEditorLanguageAtom,
  takeTopLanguageAtom,
  takeDynamicLanguageAtom,
} from '#basis/state/locale';
import { TsjrpcBaseClient } from '#basis/tsjrpc/TsjrpcBase.client';
import { applyRemoteLocaleDict } from '#features/broadcast/remote/remote-locale';
import { rootAppModalTextContentAtom } from '#shared/lib/atoms/rootAppModalTextContentAtom';
import { makeToastKOMoodConfig, makeToastOKMoodConfig } from '#shared/ui/modal';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { localeIsLoadingAtom } from '$app/store/triggers';
import type { InfiniteData } from '@tanstack/react-query';
import type { Langi } from 'shared/api';
import { IndexTsjrpcSharesModel } from 'shared/api/tsjrpc/index/tsjrpc.methods.model';
import type { LocConfArgs } from 'shared/model/+locale/locConf.model';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { LocaleGroupKey } from 'shared/model/+locale/_LocaleGroupKey';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { DashCounters, DashMessageKind, DashMessagesPage } from 'shared/model/index/visitsDashboard';
import { checkLocaleDictIntegrity } from 'shared/utils/locale/checkLocaleDict.utils';
import { forEachObjectEntries } from 'shared/utils/object.utils';
import { toast } from 'sonner';
import {
  indexDashMessageVersionAtom,
  indexIDB,
  indexUserAccessRightsAtom,
  indexVisitsOnlineAtom,
  lastUpdatedIconsMd5HashAtom,
} from '../state';

const applyLocaleGroupDict = (args: {
  value: LocConfArgs['value'];
  mod: number;
  langi: Langi;
  checkKey: number;
  isLangiGuarded: boolean;
  errorLabel: string;
  setDict: () => void;
  writeMod: () => void;
}) => {
  const isCurrentLangi = !args.isLangiGuarded || args.langi === currentLangiAtom.get();

  if (isCurrentLangi && checkLocaleDictIntegrity(args.value, args.checkKey)) {
    args.setDict();
    args.writeMod();
  } else if (isCurrentLangi) console.error(`${args.errorLabel} locale: CheckKey mismatch`);
};

type IndexTsjrpcHandlerMap = {
  [K in keyof IndexTsjrpcSharesModel]?: (
    args: Parameters<IndexTsjrpcSharesModel[K]>[0],
  ) => Promise<ReturnType<IndexTsjrpcSharesModel[K]>>;
};

const indexTsjrpcMethods = {
  refreshAccessRights: async ({ rights, mod: lastModifiedAt }) => {
    indexUserAccessRightsAtom.set(rights);
    indexIDB.updateLastModifiedAt(lastModifiedAt);
  },
  updateKnownIconPacks: async ({ actualIconPacks, iconsMd5Hash }) => {
    forEachObjectEntries(actualIconPacks, (iconName, pack) => {
      if (pack !== null) indexIDB.tb.iconPacks.put({ key: iconName, pack });
      else indexIDB.tb.iconPacks.delete(iconName);
    });

    lastUpdatedIconsMd5HashAtom.set(iconsMd5Hash);
  },

  otherFooterIcon: async ({ icon }) => otherFooterIconAtom.set(icon),

  otherFooterIconNames: async ({ iconNames }) => otherFooterIconNamesAtom.set(iconNames),

  userModal: async props => rootAppModalTextContentAtom.set(props),

  userToast: async ({ text, config, icon, iconKind, mood }) => {
    toast(text, {
      ...(mood === 'ko'
        ? makeToastOKMoodConfig(config?.className)
        : mood === 'ok'
          ? makeToastKOMoodConfig(config?.className)
          : {}),
      ...config,
      icon: icon && (
        <LazyIcon
          icon={icon}
          kind={iconKind}
        />
      ),
    });
  },

  constConfig: async ({ config, mod }) => {
    constantsConfigAtom.set(prev => ({ ...prev, ...config }));
    await indexIDB.updateLastModifiedAt(mod);
  },

  visitsOnline: async ({ count }) => {
    indexVisitsOnlineAtom.set(count);
  },

  dashMessage: async ({ message }) => {
    defaultQueryClient.setQueriesData<InfiniteData<DashMessagesPage, number>>(
      { queryKey: [QueryKey.VisitsDashboardMessages, message.kind] },
      data => {
        const firstPage = data?.pages[0];

        if (!firstPage || firstPage.messages.some(({ id }) => id === message.id)) return data;

        return {
          ...data,
          pages: [{ ...firstPage, messages: [message, ...firstPage.messages] }, ...data.pages.slice(1)],
        };
      },
    );

    // Счётчик вкладки VisitError считается по визитам из visitDB, поэтому сообщения этого вида его не увеличивают.
    if (message.kind !== DashMessageKind.VisitError)
      defaultQueryClient.setQueryData<DashCounters>(
        [QueryKey.DashCounters],
        counters =>
          counters && {
            ...counters,
            unreadCounts: {
              ...counters.unreadCounts,
              [message.kind]: (counters.unreadCounts[message.kind] ?? 0) + 1,
            },
          },
      );

    indexDashMessageVersionAtom.set(version => version + 1);
  },

  /** Живой визит вставляется в начало кэша вкладки VisitError с дедупликацией по id; версия сообщений не бампается, чтобы не дёргать рефетч всех вкладок из-за каждого визита. */
  dashVisit: async ({ visit }) => {
    defaultQueryClient.setQueriesData<InfiniteData<DashMessagesPage, number>>(
      { queryKey: [QueryKey.VisitsDashboardMessages, DashMessageKind.VisitError] },
      data => {
        const firstPage = data?.pages[0];

        if (!firstPage || firstPage.visits.some(({ id }) => id === visit.id)) return data;

        return {
          ...data,
          pages: [{ ...firstPage, visits: [visit, ...firstPage.visits] }, ...data.pages.slice(1)],
        };
      },
    );

    defaultQueryClient.setQueryData<DashCounters>(
      [QueryKey.DashCounters],
      counters =>
        counters && {
          ...counters,
          unreadCounts: {
            ...counters.unreadCounts,
            [DashMessageKind.VisitError]: (counters.unreadCounts[DashMessageKind.VisitError] ?? 0) + 1,
          },
        },
    );
  },

  locConf: async ({ key, value, mod, langi }) => {
    if (key === LocaleGroupKey.Base) {
      applyLocaleGroupDict({
        value,
        mod,
        langi,
        checkKey: BaseLocaleKey.CheckKey,
        isLangiGuarded: true,
        errorLabel: 'base',
        setDict: () => takeBaseLanguageAtom().set(value),
        writeMod: () => localeGroupsModifiedAtAtom.set(prev => ({ ...prev, base: Math.max(prev.base, mod) })),
      });

      localeIsLoadingAtom.do.increment(-1);
      return;
    }

    if (key === LocaleGroupKey.Editor) {
      applyLocaleGroupDict({
        value,
        mod,
        langi,
        checkKey: EditorLocaleKey.CheckKey,
        isLangiGuarded: true,
        errorLabel: 'editor',
        setDict: () => takeEditorLanguageAtom().set(value),
        writeMod: () => localeGroupsModifiedAtAtom.set(prev => ({ ...prev, editor: Math.max(prev.editor, mod) })),
      });

      return;
    }

    if (key === LocaleGroupKey.Top) {
      applyLocaleGroupDict({
        value,
        mod,
        langi,
        checkKey: TopKey.CheckKey,
        isLangiGuarded: true,
        errorLabel: 'top',
        setDict: () => takeTopLanguageAtom().set(value),
        writeMod: () => localeGroupsModifiedAtAtom.set(prev => ({ ...prev, top: Math.max(prev.top, mod) })),
      });

      return;
    }

    if (key === LocaleGroupKey.Dyn) {
      applyLocaleGroupDict({
        value,
        mod,
        langi,
        checkKey: DynLocaleKey.CheckKey,
        isLangiGuarded: false,
        errorLabel: 'dynamic',
        setDict: () => takeDynamicLanguageAtom(langi).set(value),
        writeMod: () =>
          localeGroupsModifiedAtAtom.set(prev => ({
            ...prev,
            dyn: { ...prev.dyn, [langi]: Math.max(prev.dyn[langi], mod) },
          })),
      });

      localeIsLoadingAtom.do.increment(-1);
      return;
    }

    if (key === LocaleGroupKey.Remote) applyRemoteLocaleDict(langi, value, mod);
  },
} satisfies IndexTsjrpcHandlerMap;

export const indexTsjrpcBaseClient = new (class Index extends TsjrpcBaseClient<
  Pick<IndexTsjrpcSharesModel, keyof typeof indexTsjrpcMethods>
> {
  constructor() {
    super({ scope: 'Index', methods: indexTsjrpcMethods });
  }
})();
