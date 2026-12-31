import { constantsConfigAtom } from '#basis/state/constantsAtom';
import { TsjrpcBaseClient } from '#basis/tsjrpc/TsjrpcBase.client';
import { cmComAudioPlayerShowCachedTracksToast } from '$cm/entities/com-audio-player';
import { cmComCommentRegisteredAltKeysAtom } from '$cm/entities/com-comment';
import { cmComFavoriteComwsAtom, cmComTopToolsAtom, cmComEditorTopToolsAtom } from '$cm/entities/index';
import { ComsInSchEventComwsPack, IExportableCom, ScheduleWidgetWid } from 'shared/api';
import { CmShareTsjrpcModel } from 'shared/api/tsjrpc/cm/share.tsjrpc.model';
import { cmComChordsErrorDict } from 'shared/model/cm/chords';
import { CmRemovedComStub } from 'shared/model/cm/com.model';
import { Bool } from 'shared/enums';
import { extractNumber, itInvokeIt, itNumSort } from 'shared/utils';
import { mapObjectEntries, objectValues } from 'shared/utils/object.utils';
import { cmIDB } from '../state/cmIDB';
import { refreshCmComwNumberDict } from '../state/cmComwNumberDict';

const updateMod = (mod: number) => cmIDB.updateLastModifiedAt(mod);

const isRemovedComStub = (com: IExportableCom | CmRemovedComStub): com is CmRemovedComStub =>
  com.isRemoved === Bool.True && com.hidden !== Bool.True;

export const cmShareTsjrpcBaseClient = new (class CmShareTsjrpcBaseClient extends TsjrpcBaseClient<CmShareTsjrpcModel> {
  constructor() {
    super({
      scope: 'CmShare',
      methods: {
        editedCom: async ({ com, mod }) => {
          delete cmComChordsErrorDict[com.w];

          let isNumberingChanged = false;

          if (com.isRemoved) {
            if (com.hidden === Bool.True) {
              await cmIDB.db.hiddenComs.put(com);
              await cmIDB.db.coms.where('w').equals(com.w).delete();
            } else {
              await cmIDB.db.coms.where('w').equals(com.w).delete();
              await cmIDB.db.hiddenComs.where('w').equals(com.w).delete();
            }

            isNumberingChanged = true;
          } else if (com.hidden === Bool.True) {
            await cmIDB.db.hiddenComs.put(com);
            isNumberingChanged =
              (await cmIDB.db.coms.where('w').equals(com.w).delete()) > 0 || com.isRemoved === Bool.False;
          } else {
            const isNewCom = (await cmIDB.db.coms.where('w').equals(com.w).count()) === 0;

            await cmIDB.db.coms.put(com);
            isNumberingChanged = isNewCom || (await cmIDB.db.hiddenComs.where('w').equals(com.w).delete()) > 0;
          }

          if (isNumberingChanged) await refreshCmComwNumberDict();

          if (com.hidden) cmIDB.updateHiddenLastModifiedAt(mod);
          else updateMod(mod);
        },

        refreshComList: async ({ coms, modifiedAt, hiddenModifiedAt }) => {
          const removedComws = coms.filter(isRemovedComStub).map(com => com.w);
          const fullComs = coms.filter((com): com is IExportableCom => !isRemovedComStub(com));
          const hiddenComs = fullComs.filter(com => com.hidden === Bool.True);
          const normalComs = fullComs.filter(com => com.hidden !== Bool.True);

          coms.forEach(com => delete cmComChordsErrorDict[com.w]);

          let hasMoved = false;

          if (removedComws.length) {
            const isComsDeleted = (await cmIDB.db.coms.where('w').anyOf(removedComws).delete()) > 0;
            const isHiddenComsDeleted = (await cmIDB.db.hiddenComs.where('w').anyOf(removedComws).delete()) > 0;

            hasMoved = isComsDeleted || isHiddenComsDeleted;
          }

          if (normalComs.length) {
            await cmIDB.db.coms.bulkPut(normalComs);
            hasMoved =
              (await cmIDB.db.hiddenComs
                .where('w')
                .anyOf(normalComs.map(com => com.w))
                .delete()) > 0 || hasMoved;
          }

          if (hiddenComs.length) {
            await cmIDB.db.hiddenComs.bulkPut(hiddenComs);
            hasMoved =
              (await cmIDB.db.coms
                .where('w')
                .anyOf(hiddenComs.map(com => com.w))
                .delete()) > 0 || hasMoved;
          }

          cmIDB.db.coms.where({ isRemoved: 1 }).delete();
          if (hasMoved || hiddenComs.length) await refreshCmComwNumberDict();
          updateMod(modifiedAt);
          cmIDB.updateHiddenLastModifiedAt(hiddenModifiedAt);
        },

        editedCat: async ({ cat }) => {
          if (cat.isRemoved) {
            await cmIDB.db.cats.where('w').equals(cat.w).delete();
          } else {
            await cmIDB.db.cats.put(cat);
          }

          updateMod(cat.m ?? cat.w);
        },

        refreshCatList: async ({ cats, modifiedAt, existCatws }) => {
          await cmIDB.db.cats.bulkPut(cats);
          cmIDB.db.cats.where('w').noneOf(existCatws).delete();
          updateMod(modifiedAt);
        },

        editedChords: async ({ chords, modifiedAt }) => {
          cmIDB.set.chordPack(prev => ({ ...prev, ...chords }));
          updateMod(modifiedAt);
        },

        refreshChordPack: async ({ pack, modifiedAt }) => {
          if (pack) cmIDB.set.chordPack(pack);
          updateMod(modifiedAt);
        },

        refreshComComments: async ({ comments, mod, alts }) => {
          await Promise.all(
            comments.map(async comment => {
              await cmIDB.tb.comCommentBlocks.put(comment);
              await cmIDB.tb.localComCommentBlocks.delete(comment.comw);
            }),
          );

          cmComCommentRegisteredAltKeysAtom.set(alts ?? []);

          updateMod(mod);
        },

        comFav_v1: async ({ fav, mod }) => {
          const prevSet = new Set(cmComFavoriteComwsAtom.get());

          mapObjectEntries(fav, (comw, is) => {
            const comwNum = extractNumber(comw);

            if (is) prevSet.add(comwNum);
            else if (prevSet.delete(comwNum)) void cmComAudioPlayerShowCachedTracksToast(comwNum);
          });

          cmComFavoriteComwsAtom.set(Array.from(prevSet).sort(itNumSort));

          updateMod(mod);
        },

        refreshComFavs: async ({ comws, mod }) => {
          const prev = cmComFavoriteComwsAtom.get();
          const newSet = new Set(comws);

          prev.filter(comw => !newSet.has(comw)).forEach(comw => void cmComAudioPlayerShowCachedTracksToast(comw));

          cmComFavoriteComwsAtom.set(comws);
          updateMod(mod);
        },

        favTools_v1: async ({ tools, mod }) => {
          cmComTopToolsAtom.set(tools);
          updateMod(mod);
        },

        eTools: async ({ tools, mod }) => {
          cmComEditorTopToolsAtom.set(tools);
          updateMod(mod);
        },

        freshSchEvComIntp_v1: async ({ intps, mod }) => {
          for (const schIntp of intps) {
            const prev = await cmIDB.db.scheduleComIntp.get(schIntp.schw);

            await cmIDB.db.scheduleComIntp.put({ schw: schIntp.schw, intp: { ...prev?.intp, ...schIntp.intp } });
          }

          updateMod(mod);
        },

        freshSchDayEvComws: async ({ packs }) => {
          const schwPackDict: PRecord<ScheduleWidgetWid, ComsInSchEventComwsPack['pack']> = {};
          const invalidateDict: Record<string, () => void> = {};
          let maxw = 0;

          for (const { comws, dayi, eventMi, schw, fio, w } of [packs].flat()) {
            const prev = (schwPackDict[schw] ??= (await cmIDB.db.scheduleComws.get(schw))?.pack ?? {});

            (prev[dayi] ??= {})[eventMi] = { fio, s: comws, w };

            maxw = Math.max(maxw, w);
          }

          await Promise.all(
            mapObjectEntries(schwPackDict, async (schwStr, pack) => {
              const schw = extractNumber(schwStr);
              await cmIDB.db.scheduleComws.put({ schw, pack });
            }),
          );

          objectValues(invalidateDict).forEach(itInvokeIt);
          updateMod(maxw);
        },

        refreshConstConfig: async ({ config, mod }) => {
          constantsConfigAtom.set(prev => ({ ...prev, ...config }));
          updateMod(mod);
        },

        refreshComWidRefDict: async ({ refs, mod }) => {
          cmIDB.set.comWidRefDict(refs);
          updateMod(mod);
        },
      },
    });
  }
})();
