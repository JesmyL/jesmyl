import Dexie from 'dexie';

const wipedDatabaseNames = ['questioner', 'storages', 'locales'];

export const indexAppVersionLabelWipeDexieDatabases = async () => {
  for (const dbName of wipedDatabaseNames) {
    await Dexie.delete(dbName);
  }
};
