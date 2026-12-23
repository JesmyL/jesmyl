import { FileStore } from 'back/complect/FileStore';
import md5 from 'md5';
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
    const configs = { [Langi.Ru]: ru, [Langi.Ua]: ua, [Langi.Kz]: kz, [Langi.En]: en };
    const storages = {} as {
      [L in Langi]: { getValue: () => Ru | Ua | Kz | En; fileModifiedAt: () => number };
    };

    forEachObjectEntries(configs, (langi, config) => {
      const hash = md5(JSON.stringify(config));
      const hashStorage = new FileStore<null | string>(`${dirPath}/${langi}.json`, null);

      if (!checkIsEq(hashStorage.getValue(), hash)) {
        log(scope, langi);
        hashStorage.setValue(hash);
      }

      storages[langi] = { getValue: () => config, fileModifiedAt: hashStorage.fileModifiedAt };
    });

    return storages;
  });
