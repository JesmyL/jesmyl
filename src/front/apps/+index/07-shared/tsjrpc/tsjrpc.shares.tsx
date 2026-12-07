import { defaultQueryClient } from '#basis/config/queryClient';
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
import { rootAppModalTextContentAtom } from '#shared/lib/atoms/rootAppModalTextContentAtom';
import { makeToastKOMoodConfig, makeToastOKMoodConfig } from '#shared/ui/modal';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { localeIsLoadingAtom } from '$app/store/triggers';
import type { InfiniteData } from '@tanstack/react-query';
import { IndexTsjrpcSharesModel } from 'shared/api/tsjrpc/index/tsjrpc.methods.model';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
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

export const indexTsjrpcBaseClient = new (class Index extends TsjrpcBaseClient<IndexTsjrpcSharesModel> {
  constructor() {
    super({
      scope: 'Index',
      methods: {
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

        baseLocConf: async ({ base, mod }) => {
          if (checkLocaleDictIntegrity(base, BaseLocaleKey.CheckKey)) {
            takeBaseLanguageAtom().set(base);
            localeGroupsModifiedAtAtom.set(prev => ({ ...prev, base: Math.max(prev.base, mod) }));
          } else console.error('base locale: CheckKey mismatch');
          localeIsLoadingAtom.do.increment(-1);
        },

        editorLocConf: async ({ editor, mod }) => {
          if (checkLocaleDictIntegrity(editor, EditorLocaleKey.CheckKey)) {
            takeEditorLanguageAtom().set(editor);
            localeGroupsModifiedAtAtom.set(prev => ({ ...prev, editor: Math.max(prev.editor, mod) }));
          } else console.error('editor locale: CheckKey mismatch');
        },

        topLocConf: async ({ top, mod }) => {
          if (checkLocaleDictIntegrity(top, TopKey.CheckKey)) {
            takeTopLanguageAtom().set(top);
            localeGroupsModifiedAtAtom.set(prev => ({ ...prev, top: Math.max(prev.top, mod) }));
          } else console.error('top locale: CheckKey mismatch');
        },

        dynLocConf: async ({ dyns, mod }) => {
          if (dyns.every(config => checkLocaleDictIntegrity(config, DynLocaleKey.CheckKey))) {
            dyns.forEach(config => takeDynamicLanguageAtom(config[DynLocaleKey.Langi]).set(config));
            localeGroupsModifiedAtAtom.set(prev => {
              const dyn = { ...prev.dyn };
              dyns.forEach(config => {
                const langi = config[DynLocaleKey.Langi];
                dyn[langi] = Math.max(dyn[langi], mod);
              });

              return { ...prev, dyn };
            });
          } else console.error('dynamic locale: CheckKey mismatch');
          localeIsLoadingAtom.do.increment(-dyns.length);
        },
      },
    });
  }
})();
