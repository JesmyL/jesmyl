import { translateBase } from 'shared/utils/locale/base';
import { IncorrectsTranslate } from './incorrectsTranslate.model';

export const translateIncorrects: IncorrectsTranslate = (key, interpolation) =>
  translateBase(it => {
    const text = it[key];
    return typeof text === 'string' ? text : '';
  }, interpolation);
