import { RemoteLocaleKey } from './_RemoteLocaleKey';

export type LocaleRemote = Record<Exclude<RemoteLocaleKey, RemoteLocaleKey.CheckKey>, string> & {
  [RemoteLocaleKey.CheckKey]: number;
};
