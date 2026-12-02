import type { Langi } from 'shared/api';
import type { LocaleTop } from 'shared/model/+locale/top';
import { translateBaseDefine } from './translate';

type TopLocale = LocaleTop<Langi>;

let takeTopLocale: () => TopLocale = () => {
  throw 'setTopLocaleProvider was never called';
};

export const setTopLocaleProvider = (provider: () => TopLocale) => {
  takeTopLocale = provider;
};

export const translateTop = translateBaseDefine(() => takeTopLocale());
