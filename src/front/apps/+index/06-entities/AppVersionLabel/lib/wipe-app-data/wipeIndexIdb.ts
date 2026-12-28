import { indexIDB } from '$index/shared/state';

export const indexAppVersionLabelWipeIndexIdb = async () => {
  await Promise.all([
    indexIDB.remove.myAccessRightRules(),
    indexIDB.remove.sshVaultSalt(),
    indexIDB.tb.schs.clear(),
    indexIDB.tb.schedulePhotos.clear(),
    indexIDB.tb.iconPacks.clear(),
    indexIDB.tb.sshConnections.clear(),
    indexIDB.tb.sshAccounts.clear(),
    indexIDB.tb.sshOpenTabs.clear(),
  ]);
  await indexIDB.resetLastModifiedAt();
};
