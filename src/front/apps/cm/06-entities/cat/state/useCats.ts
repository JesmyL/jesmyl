import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { cmIDB } from '$cm/shared/state';
import { useLiveQuery } from 'dexie-react-hooks';
import { CmCat } from 'shared/const/cm/Cat';
import { cmAdditionalCategories } from 'shared/const/cm/additionalCategories';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { CRUDOperation } from 'shared/utils/index/utils';

export const useCmCatList = () => {
  const checkAccess = useCheckUserAccessRights();
  const canViewHidden = checkAccess(AccessRightRule.CmHiddenComs, CRUDOperation.R);

  return (
    useLiveQuery(async () => {
      const [icats, coms, hiddenComs] = await Promise.all([
        cmIDB.db.cats.toArray(),
        cmIDB.db.coms.toArray(),
        cmIDB.db.hiddenComs.toArray(),
      ]);
      const cats = [...icats.map(icat => new CmCat(icat)), ...cmAdditionalCategories.map(CmCat.fromAdditional)];

      return cats.filter(cat => (cat.isHidden ? canViewHidden && hiddenComs.length > 0 : cat.hasComs(coms)));
    }, [canViewHidden]) ?? []
  );
};
