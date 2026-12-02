import { FileStore } from 'back/complect/FileStore';
import { Langi } from 'shared/api';
import { checkIsEq } from 'shared/utils/checkIsEq';
import { lazyInit } from 'shared/utils/lazyInit';
import { forEachObjectEntries } from 'shared/utils/object.utils';

export const takeLangLocaleFileStorages = <Ru, Ua, Kz, En>(
  dirPath: `/${string}`,
  scope: string,
  log: (scope: string, langi: SKey<Langi>) => void,
  [ru, ua, kz, en]: [Ru, Ua, Kz, En],
) =>
  lazyInit(() => {
    const storages = {} as { [L in Langi]: FileStore<Ru | Ua | Kz | En> };
    const dict = { [Langi.Ru]: ru, [Langi.Ua]: ua, [Langi.Kz]: kz, [Langi.En]: en };

    forEachObjectEntries(dict, (langi, config) => {
      const fileStorage = (storages[langi] ??= new FileStore(`${dirPath}/${langi}.json`, {} as Ru | Ua | Kz | En));

      if (!checkIsEq(fileStorage.getValue(), config)) {
        log(scope, langi);
        fileStorage.setValue(config);
      }
    });

    return storages;
  });
