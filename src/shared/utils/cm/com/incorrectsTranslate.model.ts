import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';

export type IncorrectsTranslate = (
  key: BaseLocaleKey,
  interpolation: Record<string, string | number | boolean>,
) => string;
