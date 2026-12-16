import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateBase } from '#basis/locale';
import { AppFooter } from '$app/AppFooter';
import { AppFooterItem } from '$app/AppFooterItem';
import { indexIsShowPlayerInFooterAtom } from '$index/shared/state';
import { useAtomValue } from 'atomaric';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';

export const CmFooter = () => {
  const isShowPlayer = useAtomValue(indexIsShowPlayerInFooterAtom);
  const checkAccess = useCheckUserAccessRights();

  return (
    <AppFooter appName="cm">
      {() => [
        <AppFooterItem
          key="all"
          idPostfix="cm-all"
          to="/cm/i/"
          title={translateBase(BaseLocaleKey.CmListsAll)}
          icon="LeftToRightListBullet"
        />,

        <AppFooterItem
          key="lists"
          idPostfix="cm-lists"
          to="/cm/li/"
          title={translateBase(BaseLocaleKey.Lists)}
          icon="Playlist01"
        />,

        isShowPlayer && (
          <AppFooterItem
            key="player"
            idPostfix="cm-player"
            to="/cm/player/"
            title={translateBase(BaseLocaleKey.CmListsPlayer)}
            icon="PlayListFavourite02"
          />
        ),

        checkAccess(AccessRightRule.CmEditor) && (
          <AppFooterItem
            key="edit"
            idPostfix="cm-edit"
            to="/cm/edit/"
            title={translateBase(BaseLocaleKey.CmListsAdmin)}
            icon="Edit02"
          />
        ),
      ]}
    </AppFooter>
  );
};
