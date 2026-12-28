import { localeGroupsModifiedAtAtom } from '#basis/state/locale';

const atomStorageKeyPrefix = 'atom\\';
const localeStorageKeyPrefix = 'lc:';
const wipedAtomKeys = ['cm:favoriteComs', 'cm:selectedComws', 'cm:comFavCache', 'index:lastUpdatedIconsMd5Hash'];

export const indexAppVersionLabelWipeLocalStorage = () => {
  const removedKeys = Object.keys(localStorage).filter(
    key =>
      key.startsWith(localeStorageKeyPrefix) ||
      wipedAtomKeys.some(atomKey => key === atomStorageKeyPrefix + atomKey),
  );

  for (const key of removedKeys) {
    localStorage.removeItem(key);
  }

  localeGroupsModifiedAtAtom.reset();
};
