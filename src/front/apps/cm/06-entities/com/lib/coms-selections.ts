import { useCheckUserAccessRightsState } from '#basis/lib/useCheckUserAccessRights';
import { contextCreator } from '#shared/lib/contextCreator';
import { cmIDB } from '$cm/shared/state';
import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
import { CmComWid } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { CRUDOperation } from 'shared/utils/index/utils';
import { takeCmComIComList } from './coms-selections.utils';

export const useCmComAllIComList = () => useLiveQuery(() => cmIDB.db.coms.toArray());
export const useCmComAllWidList = () => {
  const icoms = useCmComAllIComList();
  return useMemo(() => icoms?.map(it => it.w) ?? [], [icoms]);
};
export const useCmComAllWidListByMod = () => {
  const icoms = useCmComAllIComList();
  return useMemo(() => [...(icoms ?? [])].sort((a, b) => b.m - a.m).map(it => it.w), [icoms]);
};

export const useCmComIComList = (comwsList?: CmComWid[] | nil) => {
  const { checkAccess, isPending: isAccessRightsPending } = useCheckUserAccessRightsState();
  const canReadHidden = checkAccess(AccessRightRule.CmHiddenComs, CRUDOperation.R);

  const icoms = useLiveQuery(() => {
    const comsTable = cmIDB.db.coms;

    return (comwsList == null ? comsTable : comsTable.where('w').anyOf(comwsList)).toArray();
  }, [comwsList]);

  const hiddenIcoms = useLiveQuery(
    async () =>
      canReadHidden && comwsList != null ? cmIDB.tb.hiddenComs.where('w').anyOf(comwsList).toArray() : undefined,
    [comwsList, canReadHidden],
  );

  const shouldTakeUnknownComs = !isAccessRightsPending && !(canReadHidden && comwsList != null && hiddenIcoms == null);

  return useMemo(
    () =>
      icoms == null
        ? []
        : takeCmComIComList(comwsList, icoms, canReadHidden ? hiddenIcoms : undefined, shouldTakeUnknownComs),
    [comwsList, icoms, hiddenIcoms, canReadHidden, shouldTakeUnknownComs],
  );
};

export const [CmComListContext, useCmComListContext] = contextCreator<CmCom[]>([]);
