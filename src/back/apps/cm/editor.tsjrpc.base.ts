import { throwIfNoUserScopeAccessRight } from 'back/complect/throwIfNoUserScopeAccessRight';
import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { backLocaleError, translateBackTexts } from 'back/locales/back';
import { TsjrpcBaseServer } from 'back/tsjrpc.base.server';
import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { CmAudioSrc, CmComAudioMarkPack, CmComOrderWidNever, CmComWid, EeStorePack } from 'shared/api';
import { CmEditorTsjrpcModel } from 'shared/api/tsjrpc/cm/editor.tsjrpc.model';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { chordsBlockIncorrectMessage } from 'shared/utils/cm/com/chordsBlockIncorrectMessage';
import { eeTextIncorrects } from 'shared/utils/cm/com/eeTextIncorrects';
import { convertCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { forEachObjectEntries, objectKeys, objectLength, objectValues } from 'shared/utils/object.utils';
import { cmEditComBusyTsjrpcMethods } from './complect/edit-com-busy';
import { cmGetResourceHTMLString } from './complect/mp3-rules';
import { cmShareEditorServerTsjrpcMethods } from './editor.tsjrpc.shares';
import { chordPackFileStore, eePackFileStore, mp3ResourcesFileStorage } from './file-stores';
import {
  invalidateEeWordsCache,
  prepareEeWordsList,
  takeChordsMismatchComws,
  takeEeWordsPage,
  takeIncorrectYoYeComws,
  takeNoAudioComws,
  takeNoTrackTimemarksComws,
  takeTextReplacementErrorsComws,
} from './smart-search';
import { cmShareServerTsjrpcMethods } from './tsjrpc.shares';

const takeTupleMarksCount = (pack: CmComAudioMarkPack[CmAudioSrc] | nil) =>
  objectValues(pack).filter(Array.isArray).length;

export const cmEditorTsjrpcBaseServer = new (class CmEditor extends TsjrpcBaseServer<CmEditorTsjrpcModel> {
  constructor() {
    super({
      scope: 'CmEditor',
      methods: {
        ...cmEditComBusyTsjrpcMethods,

        setChords: async ({ chords }, { auth }) => {
          if (await throwIfNoUserScopeAccessRight(auth, 'cm', 'CHORD', 'U')) throw '';

          chordPackFileStore.setValue({ ...chordPackFileStore.getValue(), ...chords });
          const modifiedAt = chordPackFileStore.fileModifiedAt();
          cmShareServerTsjrpcMethods.editedChords({ chords, modifiedAt }, null);

          return {
            value: chords,
            description: backLocaleError(BackLocaleKey.CmEditorChordsChanged, { l: objectKeys(chords).join(', ') }),
          };
        },

        setEEWords: async ({ words }, { auth }) => {
          if (await throwIfNoUserScopeAccessRight(auth, 'cm', 'EE', 'U')) throw '';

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
                throwIfNoUserScopeAccessRight(auth, 'cm', 'EDIT', 'R');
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
          if (await throwIfNoUserScopeAccessRight(auth, 'cm', 'EE', 'R')) throw '';

          return { value: await prepareEeWordsList({ isCheckBible, pageSize }) };
        },
        takeEeWordsPage: async ({ page, pageSize, isCheckBible }, { auth }) => {
          if (await throwIfNoUserScopeAccessRight(auth, 'cm', 'EE', 'R')) throw '';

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
        getSmartSearchFilters: async (_, { visitInfo }) => ({
          value: {
            filters: [
              {
                id: BackLocaleKey.CmSmartSearchNoSecondTextSplit,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchNoSecondTextSplit),
              },
              {
                id: BackLocaleKey.CmSmartSearchNoTextSplits,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchNoTextSplits),
              },
              {
                id: BackLocaleKey.CmSmartSearchIncorrectChords,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchIncorrectChords),
              },
              {
                id: BackLocaleKey.CmSmartSearchTooFewSlides,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchTooFewSlides),
              },
              {
                id: BackLocaleKey.CmSmartSearchImpreciseMarkTimes,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchImpreciseMarkTimes),
              },
              {
                id: BackLocaleKey.CmSmartSearchAnchorsAndAnchorPlus,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchAnchorsAndAnchorPlus),
              },
              {
                id: BackLocaleKey.CmSmartSearchNoAudio,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchNoAudio),
              },
              {
                id: BackLocaleKey.CmSmartSearchNoTrackTimemarks,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchNoTrackTimemarks),
              },
              {
                id: BackLocaleKey.CmSmartSearchChordsMismatch,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchChordsMismatch),
              },
              {
                id: BackLocaleKey.CmSmartSearchIncorrectYoYe,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchIncorrectYoYe),
              },
              {
                id: BackLocaleKey.CmSmartSearchTextReplacementErrors,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchTextReplacementErrors),
              },
              {
                id: BackLocaleKey.CmSmartSearchTextReplacements,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchTextReplacements),
              },
              {
                id: BackLocaleKey.CmSmartSearchHiddenBlocks,
                title: translateBackTexts(visitInfo?.langi, BackLocaleKey.CmSmartSearchHiddenBlocks),
              },
            ],
          },
        }),
        getSmartSearchComws_1: async ({ filterId }, { auth }) => {
          if (await throwIfNoUserScopeAccessRight(auth, 'cm', 'EDIT', 'R')) throw '';

          let comws: CmComWid[];
          let descriptions: PRecord<CmComWid, string> | nil = null;

          switch (filterId) {
            case BackLocaleKey.CmSmartSearchNoSecondTextSplit:
            case BackLocaleKey.CmSmartSearchNoTextSplits: {
              const nlFilter =
                filterId === BackLocaleKey.CmSmartSearchNoSecondTextSplit
                  ? sql`(jsonb_path_exists(${comDB.nl}, '$[0] ? (@ != null)') and not jsonb_path_exists(${comDB.nl}, '$[1 to last] ? (@ != null)'))`
                  : sql`(${comDB.nl} is null or not jsonb_path_exists(${comDB.nl}, '$[*] ? (@ != null)'))`;

              comws = (
                await db
                  .select({ w: comDB.w })
                  .from(comDB)
                  .where(and(eq(comDB.isRemoved, Bool.False), nlFilter))
                  .orderBy(asc(comDB.w))
              ).map(it => it.w);
              break;
            }
            case BackLocaleKey.CmSmartSearchIncorrectChords:
              comws = (
                await db
                  .select({ w: comDB.w, c: comDB.c, c1: comDB.c1 })
                  .from(comDB)
                  .where(eq(comDB.isRemoved, Bool.False))
                  .orderBy(asc(comDB.w))
              )
                .filter(
                  ({ c, c1 }) =>
                    c.some(block => chordsBlockIncorrectMessage(block, Bool.False).errors?.length) ||
                    c1?.some(block => chordsBlockIncorrectMessage(block, Bool.True).errors?.length),
                )
                .map(it => it.w);
              break;
            case BackLocaleKey.CmSmartSearchTooFewSlides: {
              const comRows = await db
                .select({ w: comDB.w, nl: comDB.nl, al: comDB.al, am: comDB.am })
                .from(comDB)
                .where(eq(comDB.isRemoved, Bool.False))
                .orderBy(asc(comDB.w));
              const candidateWids = comRows
                .filter(
                  ({ nl, al, am }) =>
                    (nl?.[0] != null || nl?.[1] != null) && (al ?? []).some(src => takeTupleMarksCount(am?.[src]) >= 3),
                )
                .map(({ w }) => w);
              const candidateComRows = candidateWids.length
                ? await db.select().from(comDB).where(inArray(comDB.w, candidateWids)).orderBy(asc(comDB.w))
                : [];

              const foundComws: CmComWid[] = [];
              const foundDescriptions: PRecord<CmComWid, string> = {};

              candidateComRows.forEach(comRow => {
                const { w, nl, al, am } = comRow;
                const tracks = al ?? [];
                const takeTrackTupleMarks = (tracki: number) => takeTupleMarksCount(am?.[tracks[tracki]]);

                try {
                  const com = new CmCom(comRow, null, null, Bool.False);
                  const expandLines = com.makeExpandLines(null);
                  const has0 = nl?.[0] != null;
                  const has1 = nl?.[1] != null;
                  let descriptionTracki: number | nil = null;

                  if (!has0 && !has1) return;

                  if (has0 && has1) {
                    const slides0 = com.makeExpandSlides([0], true, undefined, expandLines);
                    const slides1 = com.makeExpandSlides([1], true, undefined, expandLines);
                    const markedIds = new Set<string>();

                    objectValues(am).forEach(pack => {
                      objectValues(pack).forEach(mark => {
                        if (Array.isArray(mark)) markedIds.add(convertCmBroadcastMonolineSlideOrdLineId(mark));
                      });
                    });

                    const isMarked = (slide: CmBroadcastMonolineSlide) =>
                      markedIds.has(slide.id) || [...slide.ids].some(id => markedIds.has(id));

                    if (
                      !slides1.some(
                        slide =>
                          slide.ord.wid !== CmComOrderWidNever &&
                          !isMarked(slide) &&
                          slides0.some(s0 => s0.ids.has(slide.id) && isMarked(s0)),
                      )
                    )
                      return;

                    if (tracks.length > 1) {
                      const digitTracki = tracks.findIndex(
                        (_, tracki) => takeTrackTupleMarks(tracki) * 1.5 < slides1.length,
                      );
                      if (digitTracki >= 0) descriptionTracki = digitTracki;
                    }
                  } else {
                    const slidesCount = com.makeExpandSlides([has0 ? 0 : 1], true, undefined, expandLines).length;
                    const mismatchi = tracks.findIndex((_, tracki) => {
                      const marksCount = takeTrackTupleMarks(tracki);
                      return marksCount >= 3 && slidesCount > marksCount * 1.5;
                    });

                    if (mismatchi < 0) return;
                    if (tracks.length > 1) descriptionTracki = mismatchi;
                  }

                  foundComws.push(w);
                  if (descriptionTracki != null) foundDescriptions[w] = `${descriptionTracki + 1}`;
                } catch (_error) {
                  return;
                }
              });

              comws = foundComws;
              if (objectLength(foundDescriptions)) descriptions = foundDescriptions;
              break;
            }
            case BackLocaleKey.CmSmartSearchImpreciseMarkTimes:
              comws = (
                await db
                  .select({ w: comDB.w, am: comDB.am })
                  .from(comDB)
                  .where(eq(comDB.isRemoved, Bool.False))
                  .orderBy(asc(comDB.w))
              )
                .filter(
                  ({ am }) =>
                    am != null &&
                    objectValues(am).some(src => objectKeys(src).some(time => Math.round(+time * 100) % 10 !== 0)),
                )
                .map(it => it.w);
              break;
            case BackLocaleKey.CmSmartSearchAnchorsAndAnchorPlus:
              comws = (await db.select().from(comDB).where(eq(comDB.isRemoved, Bool.False)).orderBy(asc(comDB.w)))
                .filter(comRow => {
                  try {
                    const ords = new CmCom(comRow, null, null, Bool.False).setOrders() ?? [];
                    return ords.some(ord => ord.me.isAnchorInherit) && ords.some(ord => ord.me.isAnchorInheritPlus);
                  } catch (_error) {
                    return false;
                  }
                })
                .map(it => it.w);
              break;
            case BackLocaleKey.CmSmartSearchNoAudio:
              comws = await takeNoAudioComws();
              break;
            case BackLocaleKey.CmSmartSearchNoTrackTimemarks:
              comws = await takeNoTrackTimemarksComws();
              break;
            case BackLocaleKey.CmSmartSearchChordsMismatch:
              comws = await takeChordsMismatchComws();
              break;
            case BackLocaleKey.CmSmartSearchIncorrectYoYe:
              comws = await takeIncorrectYoYeComws();
              break;
            case BackLocaleKey.CmSmartSearchTextReplacementErrors:
              comws = await takeTextReplacementErrorsComws();
              break;
            case BackLocaleKey.CmSmartSearchTextReplacements:
              comws = (
                await db
                  .select({ w: comDB.w })
                  .from(comDB)
                  .where(
                    and(eq(comDB.isRemoved, Bool.False), sql`(jsonb_path_exists(${comDB.rp}, '$[*] ? (@ != null)'))`),
                  )
                  .orderBy(asc(comDB.w))
              ).map(it => it.w);
              break;
            case BackLocaleKey.CmSmartSearchHiddenBlocks:
              comws = (await db.select().from(comDB).where(eq(comDB.isRemoved, Bool.False)).orderBy(asc(comDB.w)))
                .filter(comRow => {
                  try {
                    const ords = new CmCom(comRow, null, null, Bool.False).setOrders() ?? [];
                    return ords.some(ord => ord.wid !== CmComOrderWidNever && !ord.isVisible);
                  } catch (_error) {
                    return false;
                  }
                })
                .map(it => it.w);
              break;
            default:
              throw backLocaleError(BackLocaleKey.CmSmartSearchUnknownFilter);
          }

          return { value: descriptions ? { comws, descriptions } : { comws } };
        },
        addMp3Rule: async ({ rule }, { auth }) => {
          if (await throwIfNoUserScopeAccessRight(auth, 'cm', 'MP3', 'U')) throw '';

          mp3ResourcesFileStorage.modifyValueWithAutoSave(srcs => srcs.push(rule));

          return { description: backLocaleError(BackLocaleKey.CmEditorMp3RuleAdded) };
        },
        setMp3Rule: async ({ rule }, { auth }) => {
          if (await throwIfNoUserScopeAccessRight(auth, 'cm', 'MP3', 'U')) throw '';

          mp3ResourcesFileStorage.modifyValueWithAutoSave(list => {
            const index = list.findIndex(r => r.w === rule.w);
            if (index < 0) throw backLocaleError(BackLocaleKey.CmEditorMp3RuleNotFound);
            list.splice(index, 1, rule);
          });

          return { description: backLocaleError(BackLocaleKey.CmEditorMp3RuleChanged) };
        },

        requestFreshes: async (_, { auth }) => {
          try {
            if (await throwIfNoUserScopeAccessRight(auth, 'cm', 'EDIT', 'R')) throw '';
          } catch (_) {
            return;
          }
        },
      },
    });
  }
})();
