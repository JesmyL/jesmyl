import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { backLocaleError } from 'back/locales/back';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { checkAuthUserAccessRight } from 'back/complect/userAccessRights.utils';
import { takeUserLoginsByIds, takeUserTiny } from 'back/apps/index/tinies/userTiny';
import { takeUsersDisplayInfo } from 'back/apps/index/tinies/usersDisplayInfo';
import { ServerTSJRPCTool, TsjrpcBaseServer } from 'back/tsjrpc.base.server';
import type { TSJRPCFeedbackDiff } from 'back/tsjrpc.model';
import { takeLogginedAuthOrThrow } from 'back/utils';
import { UserId } from 'shared/api';
import {
  StoragesTsjrpcCellSelector,
  StoragesTsjrpcModel,
  StoragesTsjrpcRackCardSelector,
  StoragesTsjrpcRackSelector,
  StoragesTsjrpcRackStatusSelector,
} from 'shared/api/tsjrpc/storages/tsjrpc.model';
import { storagesColumnConfigDict } from 'shared/const/storages/storagesColumnConfigDict';
import { storagesStylePropKeysMatrix } from 'shared/const/storages/styleProps.config';
import { SortDirection } from 'shared/model/common';
import {
  StoragesRack,
  StoragesRackCard,
  StoragesRackCore,
  StoragesRackMember,
  StoragesRackMemberRole,
  StoragesRackStatus,
  StoragesRackStorageSaved,
  StoragesRackSummary,
  StoragesRackSummaryMi,
  StoragesRackSummaryType,
  StoragesRackTrail,
  StoragesRackWid,
} from 'shared/model/storages/list.model';
import {
  StoragesCell,
  StoragesColumnType,
  StoragesDictItemi,
  StoragesNestedCellMi,
  StoragesNestedCellSelectors,
  StoragesRackColumn,
} from 'shared/model/storages/rack.model';
import { itNNull, takeNextMi, withInsertedBeforei } from 'shared/utils';
import { checkIsArray, checkIsObject } from 'shared/utils/checkIs';
import { makeDeepProxyObject } from 'shared/utils/makeDeepProxyObject';
import { objectGroupBy, objectKeys, objectLength } from 'shared/utils/object.utils';
import { storagesDirStorage } from './file-stores';
import { takeMigratedRack } from './migrate-rack-team';
import { storagesStoresSharesServerTsjrpcMethods } from './tsjrpc.shares';

const storagesUsersDisplayInfoMinVersion = 1398;

export const storagesServerTsjrpcBase = new (class Storages extends TsjrpcBaseServer<StoragesTsjrpcModel> {
  constructor() {
    super({
      scope: 'Storages',
      beforeEachTools: {
        getStoragesUsersDisplayInfo: { minVersion: storagesUsersDisplayInfoMinVersion },
      },
      methods: {
        getStoragesUsersDisplayInfo: async ({ userIds, logins }, { auth }) => {
          const rows = await takeUsersDisplayInfo({ userIds, logins });
          if (await checkAuthUserAccessRight(auth?.login, AccessRightRule.StoragesList)) return { value: rows };

          return { value: rows.filter(row => row.l === auth?.login) };
        },
        requestFreshes: async ({ lastModfiedAt }, tool) => {
          lastModfiedAt = Math.trunc(lastModfiedAt);

          const auth = takeLogginedAuthOrThrow(tool.auth);
          try {
            if (await throwIfNoUserAccessRight(auth?.login, AccessRightRule.StoragesList)) throw '';
          } catch (_e) {
            return;
          }

          const authUser = await takeUserTiny({ l: auth.login });
          const { items, maxMod: initialMaxMod } = storagesDirStorage.getFreshItems(lastModfiedAt);
          let maxMod = initialMaxMod;

          for (let i = 0; i < items.length; i++) {
            const migratedRack = await takeMigratedRack(items[i].w);
            if (migratedRack == null) continue;

            items[i] = migratedRack;
            const mod = storagesDirStorage.getItemModTime(migratedRack.w);
            if (mod != null && mod > maxMod) maxMod = mod;
          }

          const racks = items.filter(rack => rack.team[authUser.id]?.role);
          let rackwRack: Partial<Record<StoragesRackWid, StoragesRackStorageSaved[]>>;

          if (racks.length)
            storagesStoresSharesServerTsjrpcMethods.refreshRacks(
              {
                racks: racks
                  .map(rack => {
                    if ('parent' in rack) {
                      rackwRack ??= objectGroupBy(racks, rack => rack.w);

                      const parentRack = rackwRack[rack.parent]?.[0] ?? storagesDirStorage.getItem(rack.parent);
                      if (!parentRack || 'parent' in parentRack) return null;
                      return { ...parentRack, ...rack };
                    }
                    return rack;
                  })
                  .filter(itNNull),
                maxMod,
              },
              tool.client,
            );
        },
        createRack: async ({ title }, tool) => {
          const auth = takeLogginedAuthOrThrow(tool.auth);
          if (await throwIfNoUserAccessRight(auth?.login, AccessRightRule.StoragesList, CRUDOperation.C)) throw '';
          const authUser = await takeUserTiny({ l: auth.login });

          const { item, mod } = await storagesDirStorage.createItem(store => ({
            ...store,
            title,
            team: {
              [authUser.id]: {
                role: StoragesRackMemberRole.Creator,
              },
            },
          }));

          if ('parent' in item) throw '';

          return { value: { rack: item, lastModfiedAt: mod } };
        },

        addRackMember: async (props, tool) => {
          const memberUser = await takeUserTiny({ l: props.login });

          return updateRack((rack, props: StoragesTsjrpcRackSelector & { member: StoragesRackMember }) => {
            rack.team[memberUser.id] = props.member;
          })(props, tool);
        },

        setRackIcon: updateRack((rack, { icon }) => {
          rack.icon = icon;
        }),

        createRackCard: updateRack(rack => {
          const emptyTitleCard = rack.cards.find(card => !card.title);
          if (emptyTitleCard != null) return { value: emptyTitleCard.i };

          const i = rack.cards.length;
          rack.cards.push({ i, title: '', status: rack.statusOrd?.[0] });

          return { value: i };
        }),

        createRackDict: updateRack((rack, { title }) => {
          rack.dicts.push({ li: [''], title });
        }),
        addManyCards: updateRack((rack, { cards }) => {
          let i = rack.cards.length;
          const prevTitlesSet = new Set(rack.cards.map(card => card.title));
          let unsavedCards = 0;

          cards.forEach(card => {
            if (!card.title || prevTitlesSet.has(card.title)) {
              unsavedCards++;
              return;
            }

            prevTitlesSet.add(card.title);
            card.i = i++;
            rack.cards.push({
              ...card,
              row: card.row?.map((cell, celli): StoragesCell<StoragesColumnType> => {
                if (cell == null || (cell[0] !== StoragesColumnType.List && cell[0] !== StoragesColumnType.String))
                  return cell!;

                const col = rack.cols[celli];
                const dict = rack.dicts['di' in col ? (col.di ?? 0) : 0];

                if (cell[0] === StoragesColumnType.List) {
                  return [
                    cell[0],
                    cell[1].map(str => {
                      if (dict == null) return 0;

                      let index = dict.li.indexOf(str);
                      if (index < 0) index = dict.li.push(str) - 1;

                      return index;
                    }),
                  ];
                }

                let index = dict.li.indexOf(cell[1]);
                if (index < 0) index = dict.li.push(cell[1]) - 1;

                return [cell[0], index];
              }),
            });
          });

          if (unsavedCards) {
            if (unsavedCards === cards.length) throw backLocaleError(BackLocaleKey.NoCardsAdded, { n: unsavedCards });

            throw backLocaleError(BackLocaleKey.NoCardsAdded, { n: unsavedCards });
          }
        }),

        createRackStatus: updateRack((rack, { title }) => {
          const statusi = rack.statuses.push({ title }) - 1;
          rack.statuses.forEach(status => status.next?.push(statusi));
          rack.statusOrd?.push(statusi);
        }),

        createColumn: updateRack((rack, { title, newColumnType, coli, colCustomProps }) => {
          if (coli != null) {
            rack.cols[coli].cols ??= [];
            rack.cols[coli].cols.push({ t: newColumnType, title, ...colCustomProps[newColumnType] });
          } else {
            rack.cols.push({ t: newColumnType, title, ...colCustomProps[newColumnType] });
            rack.colsOrd?.push(rack.cols.length - 1);
          }
        }),

        moveColumn: updateRack((rack, props) => {
          rack.colsOrd ??= rack.cols.map((_, i) => i);
          rack.colsOrd = withInsertedBeforei(rack.colsOrd, props.newi ?? rack.colsOrd.length, props.coli);

          let expectedi = 0;
          if (!rack.colsOrd.some(i => i !== expectedi++)) delete rack.colsOrd;
        }),

        editColumnFields: updateRack((rack, props) => {
          if (props.nestedColi != null) {
            const nestedCols = rack.cols[props.coli].cols;
            if (nestedCols == null) return;
            const col = nestedCols[props.nestedColi];

            nestedCols[props.nestedColi] = { ...col, ...(col && props.data[col.t]) };

            return;
          }

          const col = rack.cols[props.coli];
          rack.cols[props.coli] = { ...col, ...props.data[col.t] };
        }),

        editRackStatusIcon: updateRackStatus((rackStatus, { icon }) => {
          rackStatus.icon = icon;
        }),

        editRackStatusTitle: updateRackStatus((rackStatus, { title }) => {
          rackStatus.title = title;
        }),

        editRackStatusColor: updateRackStatus((rackStatus, { color }) => {
          rackStatus.color = color;
        }),

        toggleRackStatusNexti: updateRackStatus((status, { nextStatusi, statusi }, rack) => {
          status.next ??= rack.statuses.map((_, i) => i).filter(i => i !== statusi);

          if (status.next.includes(nextStatusi)) {
            status.next = status.next.filter(i => i !== nextStatusi);
          } else status.next.push(nextStatusi);

          if (!status.next.length || status.next.length === rack.statuses.length - 1) {
            delete status.next;
          } else if (rack.statusOrd != null) {
            const ord = rack.statusOrd;
            status.next.sort((a, b) => ord.indexOf(a) - ord.indexOf(b));
          } else status.next.sort((a, b) => a - b);
        }),

        resortRackStatuses: updateRack((rack, { statusi }) => {
          rack.statusOrd ??= rack.statuses.map((_, i) => i);
          const index = rack.statusOrd.indexOf(statusi);
          rack.statusOrd = withInsertedBeforei(rack.statusOrd, index - 1, index);

          let expectedi = 0;
          if (!rack.statusOrd.some(i => i !== expectedi++)) delete rack.statusOrd;
          else {
            const ord = rack.statusOrd;
            const indexOrdIndexDict: Record<number, number> = {};

            rack.statuses.forEach(status => {
              status.next?.sort(
                (a, b) => (indexOrdIndexDict[a] ??= ord.indexOf(a)) - (indexOrdIndexDict[b] ??= ord.indexOf(b)),
              );
            });
          }
        }),

        setRackCardStatus: updateRackCard((card, { statusi }) => {
          card.status = statusi || undefined;
        }),

        setRackManyCardsStatus: updateRack((rack, { cardis, statusi }) => {
          cardis.forEach(cardi => {
            if (rack.cards[cardi] == null || rack.cards[cardi].i !== cardi) return;

            rack.cards[cardi].status = statusi || undefined;
          });
        }),

        editRackCardTitle: updateRackCard((card, { title }) => {
          card.title = title || card.title;
        }),

        editRackCardNote: updateRackCard((card, { note }) => {
          card.note = note || undefined;
        }),

        editRackCardMeta: updateRackCard((card, { meta }) => {
          card.meta = meta || undefined;
        }),

        createDatesNestedCell: updateCell(cell => {
          if (cell[0] !== StoragesColumnType.Dates)
            throw backLocaleError(BackLocaleKey.CellTypeError, { n: 761564128398 });

          cell[1] ??= { nst: [] };
          cell[1].nst ??= [];
          let ts = undefined;

          const todayTs = new Date().setHours(0, 0, 0, 0) / 100000;
          if (!cell[1].nst.some(it => it.ts === todayTs)) ts = todayTs;

          cell[1].nst.push({
            row: [],
            mi: takeNextMi(cell[1].nst, StoragesNestedCellMi.min),
            ts,
          });
        }),

        editNestedCellProp: updateCell((cell, props) => {
          if (!checkIsObject(cell[1]) || !checkIsArray(cell[1].nst) || props.nestedCellMi == null) return;

          const nestedCell = cell[1].nst.find(cell => cell.mi === props.nestedCellMi);
          if (nestedCell == null) return;

          objectKeys(props.partialProps).forEach(key => {
            nestedCell[key] = props.partialProps[key];
          });

          if (props.sortDates != null) {
            const by = props.sortDates.prop as never;
            const sort = (a: object, b: object) =>
              a[by] == null
                ? b[by] == null
                  ? 0
                  : -1
                : b[by] == null
                  ? 1
                  : +a[by] - +b[by] || `${a}`.localeCompare(`${b}`);

            cell[1].nst.sort(props.sortDates.dir === SortDirection.Asc ? (a, b) => sort(a, b) : (a, b) => sort(b, a));
          }
        }),

        editCellValue: updateCellOrNestedCell(({ rowHolder, columni, colType, colsHolder }, { value }, _, rack) => {
          if (colType == null) return;
          const row = (rowHolder.row ??= []);
          const cell = (rowHolder.row[columni] ??= storagesColumnConfigDict[colType].def());
          const typeCell = storagesColumnConfigDict[colType].retCorrectTypeValue(value);

          if (typeCell[0] !== StoragesColumnType.String) {
            if (typeCell[0] === cell[0]) cell[1] = typeCell[1] as never;
          } else {
            const col = colsHolder.cols?.[columni] as StoragesRackColumn<StoragesColumnType.String> | nil;
            if (col?.t !== StoragesColumnType.String) return;
            const dict = rack.dicts[col.di ?? 0];
            cell[1] = dict.li.indexOf('' + value);
            if (cell[1] < 0) cell[1] = dict.li.push('' + value) - 1;
          }

          if (
            cell &&
            (
              storagesColumnConfigDict[colType].checkIsCellCanBeDelete ??
              (<Type extends StoragesColumnType>(cell: StoragesCell<Type>) => !cell[1])
            )(cell as never)
          ) {
            delete rowHolder.row[columni];
          }

          for (let i = row.length - 1; i >= 0; i--) {
            if (row[row.length - 1] == null) row.pop();
            else break;
          }
        }),

        toggleListCellValue: updateCellOrNestedCell(
          ({ rowHolder, colType, columni, colsHolder }, { title }, _, rack) => {
            const column = colsHolder.cols?.[columni] as StoragesRackColumn<StoragesColumnType.List>;
            if (column == null || column.t !== StoragesColumnType.List || colType !== StoragesColumnType.List) return;

            rowHolder.row ??= [];
            const cell = (rowHolder.row[columni] ??= [colType, []]);

            if (cell[0] !== StoragesColumnType.List) return;
            const dictList = rack.dicts[column.di ?? 0].li;
            const titleIndexDict: Record<string, StoragesDictItemi> = {};
            const titlesSet = new Set<string>();

            cell[1].forEach(titlei => {
              titlesSet.add(dictList[titlei]);
            });

            dictList.forEach((title, titlei) => {
              titleIndexDict[title] = titlei;
            });

            if (titleIndexDict[title] == null) {
              titleIndexDict[title] = dictList.length;
              dictList.push(title);
            }

            if (titlesSet.has(title)) titlesSet.delete(title);
            else titlesSet.add(title);

            titlesSet.delete('');

            cell[1] = Array.from(titlesSet)
              .sort()
              .map(title => titleIndexDict[title]);
          },
        ),

        setRackAsParent: updateRack((rack, { parentRackw }) => {
          if (rack.statuses.length > 1) throw backLocaleError(BackLocaleKey.RackStatusesExist);
          if (rack.dicts.length > 1) throw backLocaleError(BackLocaleKey.RackDictsExist);
          if (rack.cols.length > 1) throw backLocaleError(BackLocaleKey.RackColsExist);

          rack.parent = parentRackw;
          const partialRack: Partial<StoragesRackTrail> = rack;

          delete partialRack.statuses;
          delete partialRack.dicts;
          delete partialRack.cols;
          delete partialRack.colsOrd;
        }),

        editColumnType: updateRack((rack, props) => {
          if (props.list) {
            const uilSet = new Set(rack.cols[props.coli].uil);
            storagesStylePropKeysMatrix[props.list.key].forEach(key => uilSet.delete(key));
            if (props.list.value != null) uilSet.add(props.list.value);
            rack.cols[props.coli].uil = uilSet.size ? Array.from(uilSet) : undefined;
          }

          if (props.dict) {
            const uid = (rack.cols[props.coli].uid = { ...rack.cols[props.coli].uid, ...props.dict });

            objectKeys(uid).forEach(key => {
              if (uid[key] == null) delete uid[key];
            });

            if (!objectLength(uid)) delete rack.cols[props.coli].uid;
          }
        }),

        renameColumn: updateRack((rack, props) => {
          let column = rack.cols[props.coli] as StoragesRackColumn<StoragesColumnType> | nil;

          if (props.nestedColi != null) column = column?.cols?.[props.nestedColi];
          if (column == null) return;

          column.title = props.title || column.title;
        }),

        renameRack: updateRack((rack, props) => {
          rack.title = props.title || rack.title;
        }),

        addRackSummary: updateRack((rack, props) => {
          rack.sum ??= [];

          rack.sum.push({
            mi: takeNextMi(rack.sum, StoragesRackSummaryMi.min),
            formula: '',
            title: props.title,
            type: StoragesRackSummaryType.Total,
            date: new Date().setHours(0, 0, 0, 0) / 100000,
          });
        }),

        putAtRackSummary: updateRackSummary((summary, props) => {
          if (props.put.date) props.put.date = props.put.date / 100000;

          for (const key in props.put) {
            summary[key as never] = props.put[key as never];
          }
        }),
      },
    });
  }
})();

///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////

type UpdaterReturnType<RetValue> = und | void | (TSJRPCFeedbackDiff & { description?: string; value: RetValue });

const rackCore: PRecord<keyof OmitOwn<StoragesRackCore, 'w'>, 0> = {
  cards: 0,
  icon: 0,
  team: 0,
  title: 0,
};

function updateRack<Props extends StoragesTsjrpcRackSelector, RetValue, Ret extends UpdaterReturnType<RetValue>>(
  updater: (rack: StoragesRack, props: Props) => Ret,
) {
  return async (props: Props, tool: ServerTSJRPCTool): Promise<Ret> => {
    const auth = takeLogginedAuthOrThrow(tool.auth);
    if (await throwIfNoUserAccessRight(auth.login, AccessRightRule.StoragesList, CRUDOperation.U)) throw '';
    const authUser = await takeUserTiny({ l: auth.login });
    const authUserId = authUser.id;
    let ret: Ret = undefined!;
    let parentRack = null as StoragesRackStorageSaved | nil;

    const existingRack = await takeMigratedRack(props.rackw);
    if (existingRack != null && 'parent' in existingRack) await takeMigratedRack(existingRack.parent);

    const updated = storagesDirStorage.updateItem(props.rackw, rack => {
      if (!('parent' in rack)) {
        ret = updater(rack, props);
        return;
      }

      const proxyRack = makeDeepProxyObject(rack, {
        get: (_, key) => {
          if (key in rackCore) return rack[key as never];
          parentRack ??= storagesDirStorage.getItem(rack.parent);
          return parentRack?.[key as never];
        },
        onSet: (_, keys, key) => {
          if ((keys[0] ?? key) in rackCore) return true;
          if (!parentRack?.team[authUserId]?.role) throw backLocaleError(BackLocaleKey.NoParentRackEditRight);
          return true;
        },
      });

      ret = updater(proxyRack as never, props);

      if (parentRack != null) storagesDirStorage.saveItem(parentRack.w);
    });

    if (updated == null) throw backLocaleError(BackLocaleKey.StorageUpdateFailed);
    const { item, mod } = updated;

    let rack: StoragesRack = null!;

    if (parentRack != null && !('parent' in parentRack))
      storagesStoresSharesServerTsjrpcMethods.refreshRacks(
        { maxMod: mod, racks: [parentRack] },
        { logins: await takeUserLoginsByIds(objectKeys(parentRack.team).map(key => +key as UserId)) },
      );

    if ('parent' in item) {
      parentRack ??= storagesDirStorage.getItem(item.parent);
      if (parentRack == null || 'parent' in parentRack) throw backLocaleError(BackLocaleKey.ChildRackInheritance);
      rack = { ...parentRack, ...item };
    } else rack = item;

    storagesStoresSharesServerTsjrpcMethods.refreshRacks(
      { maxMod: mod, racks: [rack] },
      { logins: await takeUserLoginsByIds(objectKeys(rack.team).map(key => +key as UserId)) },
    );

    return ret;
  };
}

function updateRackStatus<
  Props extends StoragesTsjrpcRackStatusSelector,
  RetValue,
  Ret extends UpdaterReturnType<RetValue>,
>(updater: (status: StoragesRackStatus, props: Props, rack: StoragesRack) => Ret) {
  return updateRack<Props, RetValue, Ret>((rack, props) => {
    const status = rack.statuses[props.statusi];
    if (status == null) throw backLocaleError(BackLocaleKey.StatusIndexNotFound, { i: props.statusi });
    return updater(status, props, rack);
  });
}

function updateRackCard<
  Props extends StoragesTsjrpcRackCardSelector,
  RetValue,
  Ret extends UpdaterReturnType<RetValue>,
>(updater: (card: StoragesRackCard, props: Props, rack: StoragesRack) => Ret) {
  return updateRack<Props, RetValue, Ret>((rack, props) => {
    const card = rack.cards[props.cardi];
    if (card == null) throw backLocaleError(BackLocaleKey.CardNotFound);
    if (card.i !== props.cardi) throw backLocaleError(BackLocaleKey.CardLinkIncorrect);
    return updater(card, props, rack);
  });
}

function updateCellOrNestedCell<
  Props extends StoragesTsjrpcRackCardSelector & StoragesNestedCellSelectors,
  RetValue,
  Ret extends UpdaterReturnType<RetValue>,
>(
  updater: (
    holderProps: {
      rowHolder: { row?: (StoragesCell<StoragesColumnType> | nil)[] };
      colsHolder: { cols?: StoragesRackColumn<StoragesColumnType>[] };
      columni: number;
      colType?: StoragesColumnType;
    },
    props: Props,
    card: StoragesRackCard,
    rack: StoragesRack,
  ) => Ret,
) {
  return updateRackCard<Props, RetValue, Ret>((card, props, rack) => {
    if (props.coli == null) throw backLocaleError(BackLocaleKey.ColIndexMissed);

    if (props.nestedColi == null || props.nestedCellMi == null)
      return updater(
        { rowHolder: card, columni: props.coli, colType: rack.cols[props.coli].t, colsHolder: rack },
        props,
        card,
        rack,
      );

    const column = rack.cols[props.coli];
    if (column == null) throw backLocaleError(BackLocaleKey.ColumnNotFound);

    card.row ??= [];
    const cardCell = card.row[props.coli];
    if (cardCell == null || !checkIsObject(cardCell[1])) throw backLocaleError(BackLocaleKey.CardCellInvalid);

    const rowHolder = cardCell[1]?.nst.find(it => it.mi === props.nestedCellMi);
    if (!checkIsObject(rowHolder)) throw backLocaleError(BackLocaleKey.RowHolderInvalid);

    return updater(
      { rowHolder, columni: props.nestedColi, colType: column.cols?.[props.nestedColi].t, colsHolder: column },
      props,
      card,
      rack,
    );
  });
}

function updateCell<Props extends StoragesTsjrpcCellSelector, RetValue, Ret extends UpdaterReturnType<RetValue>>(
  updater: (
    cell: StoragesCell<StoragesColumnType>,
    props: Props,
    column: StoragesRackColumn<StoragesColumnType>,
    card: StoragesRackCard,
    rack: StoragesRack,
  ) => Ret,
) {
  return updateRackCard<Props, RetValue, Ret>((card, props, rack) => {
    const column = rack.cols[props.coli];
    if (column == null) throw backLocaleError(BackLocaleKey.ColumnNotFound);

    card.row ??= [];
    const cell = (card.row[props.coli] ??= storagesColumnConfigDict[column.t].def());

    if (column.t !== cell[0]) throw backLocaleError(BackLocaleKey.CardTypeIncorrect);

    return updater(cell, props, column, card, rack);
  });
}

function updateRackSummary<
  Props extends StoragesTsjrpcRackSelector & { summaryMi: StoragesRackSummaryMi },
  RetValue,
  Ret extends UpdaterReturnType<RetValue>,
>(updater: (status: StoragesRackSummary, props: Props, rack: StoragesRack) => Ret) {
  return updateRack<Props, RetValue, Ret>((rack, props) => {
    const summary = rack.sum?.find(sum => sum.mi === props.summaryMi);
    if (summary == null) throw backLocaleError(BackLocaleKey.SummaryNotFound);
    return updater(summary, props, rack);
  });
}
