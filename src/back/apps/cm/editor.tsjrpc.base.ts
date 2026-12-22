import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { checkAuthUserAccessRight } from 'back/complect/userAccessRights.utils';
import { backLocaleError, translateBackTexts } from 'back/locales/back';
import { TsjrpcBaseServer } from 'back/tsjrpc.base.server';
import { EeStorePack } from 'shared/api';
import { CmEditorTsjrpcModel } from 'shared/api/tsjrpc/cm/editor.tsjrpc.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { eeTextIncorrects } from 'shared/utils/cm/com/eeTextIncorrects';
import { forEachObjectEntries, mapObjectEntries, objectKeys } from 'shared/utils/object.utils';
import { cmEditComBusyTsjrpcMethods } from './complect/edit-com-busy';
import { cmGetResourceHTMLString } from './complect/mp3-rules';
import { cmShareEditorServerTsjrpcMethods } from './editor.tsjrpc.shares';
import { chordPackFileStore, eePackFileStore, mp3ResourcesFileStorage } from './file-stores';
import {
  cmSmartSearchFilterDict,
  cmSmartSearchFilterOrder,
  invalidateEeWordsCache,
  nlSmallWords,
  prepareEeWordsList,
  takeCmSmartSearchFilterScope,
  takeEeWordsPage,
} from './smart-search';
import { cmShareServerTsjrpcMethods } from './tsjrpc.shares';

export const cmEditorTsjrpcBaseServer = new (class CmEditor extends TsjrpcBaseServer<CmEditorTsjrpcModel> {
  constructor() {
    super({
      scope: 'CmEditor',
      methods: {
        ...cmEditComBusyTsjrpcMethods,

        setChords: async ({ chords }, { auth }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmChords, CRUDOperation.U)) throw '';

          chordPackFileStore.setValue({ ...chordPackFileStore.getValue(), ...chords });
          const modifiedAt = chordPackFileStore.fileModifiedAt();
          cmShareServerTsjrpcMethods.editedChords({ chords, modifiedAt }, null);

          return {
            value: chords,
            description: backLocaleError(BackLocaleKey.CmEditorChordsChanged, { l: objectKeys(chords).join(', ') }),
          };
        },

        setEEWords: async ({ words }, { auth }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmYoYeRules, CRUDOperation.U)) throw '';

          eePackFileStore.setValue({ ...eePackFileStore.getValue(), ...words });
          invalidateEeWordsCache();
          const modifiedAt = eePackFileStore.fileModifiedAt();
          cmShareEditorServerTsjrpcMethods.editedEEWords(
            {
              words,
              modifiedAt,
            },
            (_, auth) => {
              try {
                throwIfNoUserAccessRight(auth, AccessRightRule.CmEditor, CRUDOperation.R);
              } catch (_) {
                return false;
              }
              return true;
            },
          );

          return {
            value: words,
            description: backLocaleError(BackLocaleKey.CmEditorEEWordsChanged, { l: objectKeys(words).join(', ') }),
          };
        },

        checkTextEe: async ({ texts }) => {
          const pack = eePackFileStore.getValue();

          return { value: texts.map(text => eeTextIncorrects(text, pack)) };
        },
        getEEWords: async ({ words: requestedWords }) => {
          const pack = eePackFileStore.getValue();
          const words: EeStorePack = {};

          requestedWords.forEach(word => {
            if (pack[word] != null) words[word] = pack[word];
          });

          return { value: words };
        },
        prepareEeWordsList: async ({ isCheckBible, pageSize }, { auth }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmYoYeRules, CRUDOperation.R)) throw '';

          return { value: await prepareEeWordsList({ isCheckBible, pageSize }) };
        },
        takeEeWordsPage: async ({ page, pageSize, isCheckBible }, { auth }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmYoYeRules, CRUDOperation.R)) throw '';

          return { value: await takeEeWordsPage({ page, pageSize, isCheckBible }) };
        },
        searchEEWords: async ({ query, limit }) => {
          const search = query.toLowerCase().replaceAll('ё', 'е');
          const words: EeStorePack = {};
          let total = 0;

          forEachObjectEntries(eePackFileStore.getValue(), (word, code) => {
            if (!word.includes(search)) return;
            total++;

            if (total <= limit) words[word] = code;
          });

          return { value: { words, total } };
        },
        getIncorrectEeWords: async () => {
          const words: string[] = [];

          forEachObjectEntries(eePackFileStore.getValue(), (word, code) => {
            if (code === 2 || (Array.isArray(code) && code.includes(2))) words.push(word);
          });

          return { value: { words } };
        },
        getResourceHTMLString: cmGetResourceHTMLString,
        getMp3RulesList: async () => ({ value: mp3ResourcesFileStorage.getValue() }),
        getSmartSearchFilters: async (_, { auth, visitInfo }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmEditor, CRUDOperation.R)) throw '';

          const filters = (
            await Promise.all(
              mapObjectEntries(cmSmartSearchFilterDict, async (key, entry) => {
                if (!entry) throw 'Smart search filter entry is missing';

                if (!(await checkAuthUserAccessRight(auth, takeCmSmartSearchFilterScope(entry), CRUDOperation.R)))
                  return null;

                const id = +key as BackLocaleKey;
                return { id, title: translateBackTexts(visitInfo?.langi, id), tab: entry.tab };
              }),
            )
          )
            .filter(filter => filter !== null)
            .sort((a, b) => cmSmartSearchFilterOrder.indexOf(a.id) - cmSmartSearchFilterOrder.indexOf(b.id));

          return { value: { filters } };
        },
        getSmartSearchComws_2: async ({ filterId }, { auth, visitInfo }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmEditor, CRUDOperation.R)) throw '';

          const entry = cmSmartSearchFilterDict[filterId];
          if (!entry) throw backLocaleError(BackLocaleKey.CmSmartSearchUnknownFilter);

          if (!(await checkAuthUserAccessRight(auth, takeCmSmartSearchFilterScope(entry), CRUDOperation.R))) throw '';

          return { value: await entry.action(visitInfo, auth?.login) };
        },
        getNlSmallWords: async (_, { auth }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmEditor, CRUDOperation.R)) throw '';

          return { value: nlSmallWords };
        },
        addMp3Rule: async ({ rule }, { auth }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmMp3Rules, CRUDOperation.U)) throw '';

          mp3ResourcesFileStorage.modifyValueWithAutoSave(srcs => srcs.push(rule));

          return { description: backLocaleError(BackLocaleKey.CmEditorMp3RuleAdded) };
        },
        setMp3Rule: async ({ rule }, { auth }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmMp3Rules, CRUDOperation.U)) throw '';

          mp3ResourcesFileStorage.modifyValueWithAutoSave(list => {
            const index = list.findIndex(r => r.w === rule.w);
            if (index < 0) throw backLocaleError(BackLocaleKey.CmEditorMp3RuleNotFound);
            list.splice(index, 1, rule);
          });

          return { description: backLocaleError(BackLocaleKey.CmEditorMp3RuleChanged) };
        },

        requestFreshes: async (_, { auth }) => {
          try {
            if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmEditor, CRUDOperation.R)) throw '';
          } catch (_) {
            return;
          }
        },
      },
    });
  }
})();
